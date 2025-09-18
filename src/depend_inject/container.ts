import { ITaskRepository } from '@/domain/ports/Task.repository.interface';
import { TaskRepository } from '@/infra/db/watermelon/Task.repository';

class Container {
  taskRepo: ITaskRepository = new TaskRepository();
  
}
export const container = new Container();