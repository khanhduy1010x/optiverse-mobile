import { IFlashcardRepository } from '@/domain/ports/Flashcard.repository.interface';
import { ITaskRepository } from '@/domain/ports/Task.repository.interface';
import { FlashcardRepository } from '@/infra/db/watermelon/Flashcard.repository';
import { TaskRepository } from '@/infra/db/watermelon/Task.repository';

class Container {
  taskRepo: ITaskRepository = new TaskRepository();
  flashcardRepo: IFlashcardRepository = new FlashcardRepository();
}
export const container = new Container();