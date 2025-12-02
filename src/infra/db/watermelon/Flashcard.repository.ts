import { Q } from '@nozbe/watermelondb';
import { v4 as uuidv4 } from 'uuid';
import { FlashcardDeck, Flashcard, Review, Grade, FlashcardDeckInput, FlashcardInput, ReviewInput } from '@/domain/entities/Flashcard.entity';
import { wmelonDb } from './database';
import { IFlashcardRepository } from '@/domain/ports/Flashcard.repository.interface';
import { FlashcardDeckModel, FlashcardModel, ReviewModel } from './models/Flashcard.model';
import { initCard, reviewCard } from '@/utils/flashcard/spacedRepetition.algorithm';
import { formatElapsedTime } from '@/utils/flashcard/time.util';
import TagModel from './models/Tag.model';
import DeckTagModel from './models/DeckTag.model';

export class FlashcardRepository implements IFlashcardRepository {
  private deckCol = wmelonDb.get<FlashcardDeckModel>('flashcard_decks');
  private flashcardCol = wmelonDb.get<FlashcardModel>('flashcards');
  private reviewCol = wmelonDb.get<ReviewModel>('reviews');
  private tagCol = wmelonDb.get<TagModel>('tags');
  private pivotCol = wmelonDb.get<DeckTagModel>('deck_tags');

  private computeCountsFromFlashcards(flashcards: FlashcardModel[]) {
    const newCount = flashcards.filter(fc => (fc.reviewCount || 0) < 5).length;
    const learningCount = flashcards.filter(fc => (fc.reviewCount || 0) >= 5 && (fc.reviewCount || 0) < 15).length;
    const reviewingCount = flashcards.filter(fc => (fc.reviewCount || 0) >= 15).length;
    return { newCount, learningCount, reviewingCount };
  }

  observeDeckList() {
    return this.deckCol.query(Q.sortBy('updated_at', Q.desc)).observeWithColumns(['updated_at']);
  }

  observeDeck(id: string) {
    return this.flashcardCol.query(Q.where('deck_id', id), Q.sortBy('updated_at', Q.desc)).observeWithColumns(['updated_at']);
  }

  async listDeck(): Promise<FlashcardDeck[]> {
    const rows = await this.deckCol.query(Q.sortBy('updated_at', Q.desc)).fetch();

    const results = await Promise.all(
      rows.map(async (m) => {
        // Compute aggregated counts for this deck
        const flashcards = await this.flashcardCol.query(Q.where('deck_id', m.id)).fetch();
        const { newCount, learningCount, reviewingCount } = this.computeCountsFromFlashcards(flashcards);
        // Fetch tags via deck_tags pivot
        const pivots = await this.pivotCol.query(Q.where('deck_id', m.id)).fetch();
        const tagIds = pivots.map(p => p.tagId);
        const tags = await Promise.all(tagIds.map(async (tid) => {
          try { const t = await this.tagCol.find(tid); return { id: t.id, title: t.title, color: (t as any).color, updatedAt: t.updatedAt }; } catch { return null; }
        }));
        return {
          id: m.id,
          title: m.title,
          description: m.description,
          nextReview: m.nextReview,
          updatedAt: m.updatedAt,
          newCount,
          learningCount,
          reviewingCount,
          tags: tags.filter(Boolean) as any,
          flashcards: []
        }
      })
    )

    return results;
  }

  async getDeck(id: string): Promise<FlashcardDeck> {
    const item = await this.deckCol.find(id);
    const flashcards = await this.flashcardCol.query(Q.where('deck_id', id)).fetch();
    const { newCount, learningCount, reviewingCount } = this.computeCountsFromFlashcards(flashcards);
    // Fetch tags via deck_tags pivot
    const pivots = await this.pivotCol.query(Q.where('deck_id', id)).fetch();
    const tags = await Promise.all(pivots.map(async (p) => {
      try { const t = await this.tagCol.find(p.tagId); return { id: t.id, title: t.title, color: (t as any).color, updatedAt: t.updatedAt }; } catch { return null; }
    }));

    return {
      id: item.id,
      title: item.title,
      description: item.description,
      nextReview: item.nextReview,
      updatedAt: item.updatedAt,
      newCount,
      learningCount,
      reviewingCount,
      tags: tags.filter(Boolean) as any,
      flashcards: []
    }
  }

  async createDeck(input: FlashcardDeckInput): Promise<{ deckId: string; }> {
    const deckId = uuidv4();
    try {
      const now = Date.now();

      const deckRec = this.deckCol.prepareCreate((rec: FlashcardDeckModel) => {
        (rec as any)._raw.id = deckId;
        rec.title = input.title;
        rec.description = input.description ?? '';
        rec.nextReview = 0;
        rec.updatedAt = now;
      })

      const pivotCreates: any[] = [];
      if (Array.isArray(input.tags) && input.tags.length) {
        for (const tagId of input.tags) {
          const pivotId = uuidv4();
          const pivotRec = this.pivotCol.prepareCreate((rec: DeckTagModel) => {
            (rec as any)._raw.id = pivotId;
            (rec as any)._raw.deck_id = deckId;
            (rec as any)._raw.tag_id = tagId;
            rec.updatedAt = now;
          });
          pivotCreates.push(pivotRec);
        }
      }

      await wmelonDb.write(async () => {
        await wmelonDb.batch(deckRec, ...pivotCreates);
      });

      // Since there's no remote sync, immediately mark the new deck as synced
      try {
        const created = await this.deckCol.find(deckId);
        await wmelonDb.write(async () => {
          await (created as any).markAsSynced?.();
        });
      } catch {}
    } catch (e) {
      console.log(e)
    }

    return { deckId };
  }

  async updateDeck(id: string, input: FlashcardDeckInput): Promise<{ deckId: string; }> {
    const now = Date.now();

    // Step 1: Clean up any pending changes on the deck and related pivot records
    await wmelonDb.write(async () => {
      const item = await this.deckCol.find(id);
      const status = ((item as any)?._raw?._status ?? 'synced') as string;
      
      if (status !== 'synced' && (item as any).markAsSynced) {
        await (item as any).markAsSynced();
      }

      // Also sync existing pivot records
      const existingPivots = await this.pivotCol.query(Q.where('deck_id', id)).fetch();
      for (const pivot of existingPivots) {
        const pivotStatus = ((pivot as any)?._raw?._status ?? 'synced') as string;
        if (pivotStatus !== 'synced' && (pivot as any).markAsSynced) {
          await (pivot as any).markAsSynced();
        }
      }
    });

    // Step 2: Fetch the item again after syncing to get clean reference
    const item = await this.deckCol.find(id);

    const patches: any[] = [];

    const itemPatch = item.prepareUpdate((rec: FlashcardDeckModel) => {
      rec.title = input.title;
      rec.description = input.description ?? '';
      rec.updatedAt = now;
    })
    patches.push(itemPatch);

    // Replace tag assignments when 'tags' present in input
    if (Array.isArray(input.tags)) {
      const existingPivots = await this.pivotCol.query(Q.where('deck_id', id)).fetch();
      const existingTagIds = new Set(existingPivots.map(p => p.tagId));
      const newTagIds = new Set(input.tags);

      const toAdd = [...newTagIds].filter(t => !existingTagIds.has(t));
      const toRemove = [...existingTagIds].filter(t => !newTagIds.has(t));

      for (const tagId of toAdd) {
        const pivotId = uuidv4();
        const pivotRec = this.pivotCol.prepareCreate((rec: DeckTagModel) => {
          (rec as any)._raw.id = pivotId;
          (rec as any)._raw.deck_id = id;
          (rec as any)._raw.tag_id = tagId;
          rec.updatedAt = now;
        });
        patches.push(pivotRec);
      }

      for (const tagId of toRemove) {
        const pivot = existingPivots.find(p => p.tagId === tagId);
        if (pivot) {
          const destroy = pivot.prepareDestroyPermanently();
          patches.push(destroy);
        }
      }
    }

    await wmelonDb.write(async () => {
      await wmelonDb.batch(...patches);
    })

    return { deckId: id };
  }

  async deleteDeck(id: string): Promise<void> {

    const item = await this.deckCol.find(id);

    const subItems = await this.flashcardCol.query(Q.where('deck_id', id)).fetch();

    const subsubItems = await this.reviewCol.query(Q.where('flashcard_id', Q.oneOf(subItems.map(i => i.id)))).fetch();
    const pivots = await this.pivotCol.query(Q.where('deck_id', id)).fetch();

    // Step 1: Sync all records if they have pending changes
    await wmelonDb.write(async () => {
      const getStatus = (m: any) => ((m as any)?._raw?._status ?? 'synced') as string;

      if (getStatus(item) !== 'synced' && (item as any).markAsSynced) {
        await (item as any).markAsSynced();
      }

      for (const sub of subItems) {
        if (getStatus(sub) !== 'synced' && (sub as any).markAsSynced) {
          await (sub as any).markAsSynced();
        }
      }

      for (const subsub of subsubItems) {
        if (getStatus(subsub) !== 'synced' && (subsub as any).markAsSynced) {
          await (subsub as any).markAsSynced();
        }
      }

      for (const p of pivots) {
        if (getStatus(p) !== 'synced' && (p as any).markAsSynced) {
          await (p as any).markAsSynced();
        }
      }
    });

    // Step 2: Fetch clean references and delete
    const refreshedItem = await this.deckCol.find(id);
    const refreshedSubItems = await this.flashcardCol.query(Q.where('deck_id', id)).fetch();
    const refreshedSubSubItems = await this.reviewCol.query(Q.where('flashcard_id', Q.oneOf(refreshedSubItems.map(i => i.id)))).fetch();
    const refreshedPivots = await this.pivotCol.query(Q.where('deck_id', id)).fetch();

    await wmelonDb.write(async () => {
      const deletions = [
        ...refreshedSubSubItems.map(i => i.prepareDestroyPermanently()),
        ...refreshedSubItems.map(i => i.prepareDestroyPermanently()),
        ...refreshedPivots.map(p => p.prepareDestroyPermanently()),
        refreshedItem.prepareDestroyPermanently(),
      ];
      await wmelonDb.batch(...deletions);
    });
  }

  async listFlashcard(deckId: string): Promise<Flashcard[]> {
    const rows = await this.flashcardCol.query(Q.where('deck_id', deckId), Q.sortBy('updated_at', Q.desc)).fetch();

    const results = await Promise.all(
      rows.map(async (m) => {
        const items = await m.reviews.fetch();
        return {
          id: m.id,
          deckId: m.deckId,
          front: m.front,
          back: m.back,
          difficulty: m.difficulty,
          stability: m.stability,
          retrievability: m.retrievability,
          lastReview: m.lastReview,
          nextReview: m.nextReview,
          reviewCount: m.reviewCount,
          updatedAt: m.updatedAt,
          reviews: items
        }
      })
    )

    return results;
  }

  async createFlashcard(input: FlashcardInput): Promise<{ flashcardId: string; }> {
    const flashcardId = uuidv4();
    const now = Date.now();

    const { difficulty, stability, lastReview, nextReview, reviewCount } = initCard(now);

    const flashcardRec = this.flashcardCol.prepareCreate((rec: FlashcardModel) => {
      (rec as any)._raw.id = flashcardId;
      rec.deckId = input.deckId;
      rec.front = input.front;
      rec.back = input.back;
      rec.difficulty = difficulty;
      rec.stability = stability;
      rec.retrievability = 0;
      rec.lastReview = lastReview;
      rec.nextReview = nextReview;
      rec.reviewCount = reviewCount;
      rec.updatedAt = now;
    })

    const deck = await this.deckCol.find(input.deckId);
    const deckPatch = deck.prepareUpdate((rec: FlashcardDeckModel) => {
      rec.nextReview = nextReview;
      rec.updatedAt = now;
    })

    await wmelonDb.write(async () => {
      await wmelonDb.batch(flashcardRec, deckPatch);
    });

    return { flashcardId };
  }

  async importFlashcards(input: FlashcardInput[]): Promise<{ flashcardIds: string[]; }> {
    const flashcardIds: string[] = [];
    const now = Date.now();

    const flashcardRecs = input.map((flashcardInput) => {
      const flashcardId = uuidv4();
      const { difficulty, stability, lastReview, nextReview, reviewCount } = initCard(now);

      // Tạo bản ghi flashcard
      const flashcardRec = this.flashcardCol.prepareCreate((rec: FlashcardModel) => {
        (rec as any)._raw.id = flashcardId;
        rec.deckId = flashcardInput.deckId;
        rec.front = flashcardInput.front;
        rec.back = flashcardInput.back;
        rec.difficulty = difficulty;
        rec.stability = stability;
        rec.retrievability = 0;
        rec.lastReview = lastReview;
        rec.nextReview = nextReview;
        rec.reviewCount = reviewCount;
        rec.updatedAt = now;
      });

      // Thêm flashcardId vào mảng
      flashcardIds.push(flashcardId);

      return flashcardRec;
    });

    const deck = await this.deckCol.find(input[0].deckId);
    const deckPatch = deck.prepareUpdate((rec: FlashcardDeckModel) => {
      rec.nextReview = now;
      rec.updatedAt = now;
    })

    await wmelonDb.write(async () => {
      await wmelonDb.batch(...flashcardRecs, deckPatch);
    });

    return { flashcardIds };


  }

  async updateFlashcard(id: string, input: FlashcardInput): Promise<{ flashcardId: string; }> {
    const now = Date.now();

    const item = await this.flashcardCol.find(id);
    const itemPatch = item.prepareUpdate((rec: FlashcardModel) => {
      rec.front = input.front;
      rec.back = input.back;
      rec.updatedAt = now;
    })

    const deck = await this.deckCol.find(item.deckId);
    const deckPatch = deck.prepareUpdate((rec: FlashcardDeckModel) => {
      rec.updatedAt = now;
    })

    await wmelonDb.write(async () => {
      await wmelonDb.batch(itemPatch, deckPatch);
    })

    return { flashcardId: id };
  }

  async deleteFlashcard(id: string): Promise<void> {
    try {
      const item = await this.flashcardCol.find(id);

      const subItems = await this.reviewCol.query(Q.where('flashcard_id', id)).fetch();

      const deck = await this.deckCol.find(item.deckId);
      const otherFlashcards = await deck.flashcards.fetch();


      await wmelonDb.write(async () => {
        const deletions = [
          ...subItems.map(i => i.prepareDestroyPermanently()),
          item.prepareDestroyPermanently(),
        ];

        const remainingNextReviews = otherFlashcards
          .filter(f => f.id !== id)
          .map(f => f.nextReview);


        const newDeckNextReview = remainingNextReviews.length > 0
          ? Math.min(...remainingNextReviews)
          : 0;

        const deckPatch = deck.prepareUpdate(rec => {
          rec.nextReview = newDeckNextReview;
          rec.updatedAt = Date.now();
        });

        await wmelonDb.batch(deckPatch, ...deletions);
      });
    } catch (error) {
      console.log('Error: ', error)
    }
  }

  async getLearnList(deckId: string): Promise<Flashcard[]> {
    const currentTime = Date.now();

    const rows = await this.flashcardCol.query(
      Q.where('deck_id', deckId),
      Q.where('next_review', Q.lte(currentTime)),
      Q.sortBy('updated_at', Q.desc)
    ).fetch();


    const results = await Promise.all(
      rows.map(async (m) => {
        const items = await m.reviews.fetch();
        return {
          id: m.id,
          deckId: m.deckId,
          front: m.front,
          back: m.back,
          difficulty: m.difficulty,
          stability: m.stability,
          retrievability: m.retrievability,
          lastReview: m.lastReview,
          nextReview: m.nextReview,
          reviewCount: m.reviewCount,
          updatedAt: m.updatedAt,
          reviews: items
        }
      })
    )

    return results;
  }

  async review(flashcard: Flashcard, input: ReviewInput): Promise<{ flashcard: Flashcard; review: Review; }> {
    const now = Date.now();
    const reviewId = uuidv4();
    const result = reviewCard({
      ...flashcard
    }, {
      ...input,
      nowTs: now
    })

    const { newState, ...reviewed } = result;

    const reviewRec = this.reviewCol.prepareCreate((rec: ReviewModel) => {
      (rec as any)._raw.id = reviewId;
      rec.flashcardId = flashcard.id;
      rec.timestamp = now;
      rec.grade = input.grade;
      rec.interval = reviewed.nextIntervalDays;
      rec.oldStability = reviewed.oldStability;
      rec.newStability = reviewed.newStability;
      rec.newDifficulty = reviewed.newDifficulty;
    })

    const fc = await this.flashcardCol.find(flashcard.id);
    const fcPatch = fc.prepareUpdate((rec: FlashcardModel) => {
      rec.difficulty = newState.difficulty;
      rec.stability = newState.stability;
      rec.lastReview = newState.lastReview;
      rec.nextReview = newState.nextReview;
      rec.reviewCount = newState.reviewCount;
      rec.retrievability = reviewed.currentRetrievability;
      rec.updatedAt = now;
    })

    const flashcards = await this.flashcardCol.query(Q.where('deck_id', fc.deckId)).fetch();
    const deck = await this.deckCol.find(fc.deckId);

    let minNextReview = flashcards
      .filter(currentFc => currentFc.id !== fc.id)
      .reduce((min, currentFc) => Math.min(min, currentFc.nextReview), Infinity);

    minNextReview = Math.min(minNextReview, newState.nextReview);

    const deckPatch = deck.prepareUpdate((rec: FlashcardDeckModel) => {
      rec.nextReview = minNextReview;
      rec.updatedAt = now;
    })

    await wmelonDb.write(async () => {
      await Promise.all([wmelonDb.batch(reviewRec), wmelonDb.batch(fcPatch), wmelonDb.batch(deckPatch)]);
    });

    return {
      flashcard: {
        ...flashcard,
        ...newState
      },
      review: {
        id: reviewId,
        flashcardId: flashcard.id,
        timestamp: now,
        grade: input.grade,
        interval: reviewed.nextIntervalDays,
        oldStability: reviewed.oldStability,
        newStability: reviewed.newStability,
        newDifficulty: reviewed.newDifficulty
      }
    }
  }

}