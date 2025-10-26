import { IFlashcardRepository } from "@/domain/ports/Flashcard.repository.interface";
import { ITaskRepository } from "@/domain/ports/Task.repository.interface";
import { IFolderRepository } from "@/domain/ports/Folder.repository.interface";
import { INoteRepository } from "@/domain/ports/Note.repository.interface";
import { ITagRepository } from "@/domain/ports/Tag.repository.interface";
import { FlashcardRepository } from "@/infra/db/watermelon/Flashcard.repository";
import { TaskRepository } from "@/infra/db/watermelon/Task.repository";
import { FolderRepository } from "@/infra/db/watermelon/Folder.repository";
import { NoteRepository } from "@/infra/db/watermelon/Note.repository";
import { TagRepository } from "@/infra/db/watermelon/Tag.repository";
import { IFolderNoteRepository } from "@/domain/ports/FolderNote.repository.interface";
import { FolderNoteRepository } from "@/infra/db/watermelon/FolderNote.repository";
import { IFocusRepository } from "@/domain/ports/Focus.repository.interface";
import { FocusRepository } from "@/infra/db/watermelon/Focus.repository";

class Container {
  taskRepo: ITaskRepository = new TaskRepository();
  folderRepo: IFolderRepository = new FolderRepository();
  noteRepo: INoteRepository = new NoteRepository();
  folderNoteRepo: IFolderNoteRepository = new FolderNoteRepository();
  flashcardRepo: IFlashcardRepository = new FlashcardRepository();
  focusRepo: IFocusRepository = new FocusRepository();
  tagRepo: ITagRepository = new TagRepository();
}

export const container = new Container();
