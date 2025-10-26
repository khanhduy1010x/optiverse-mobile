import { useEffect, useState } from 'react';
import { container } from '@/depend_inject/container';
import { Task, TaskInput } from '@/domain/entities/Task.entity';

export function useTask() {
  const repo = container.taskRepo;
  const [items, setItems] = useState<Task[]>([]);

  useEffect(() => {
    const obs = repo.observeAll?.();
    if (obs?.subscribe) {
      const sub = obs.subscribe((models: any[]) => {
        (async () => {
          const mapped = await Promise.all(models.map(async (m: any) => {
            let events: any[] = [];
            try {
              events = await m.taskEvents?.fetch?.() ?? [];
            } catch {
              events = [];
            }
            return {
              id: m.id,
              title: m.title,
              description: m.description,
              status: m.status,
              priority: m.priority,
              createdAt: (m as any).createdAt ?? m.updatedAt,
              updatedAt: m.updatedAt,
              taskEvents: events,
            } as Task;
          }))
          setItems(mapped);
        })();
      });
      return () => sub.unsubscribe?.();
    }
    repo.list().then(setItems);
  }, [repo]);

  return {
    items,
    getList: () => repo.list(),
    getTask: (id: string) => repo.get(id),
    create: (input: TaskInput) => repo.create(input),
    update: (id: string, input: TaskInput) => repo.update(id, input),
    remove: (id: string) => repo.delete(id),
  };
}
