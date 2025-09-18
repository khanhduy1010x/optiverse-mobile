import { useEffect, useState } from 'react';
import { container } from '@/depend_inject/container';
import { Task } from '@/domain/entities/Task.entity';

export function useTask() {
  const repo = container.taskRepo;
  const [items, setItems] = useState<Task[]>([]);

  useEffect(() => {
    const obs = repo.observeAll?.();
    if (obs?.subscribe) {
      const sub = obs.subscribe((models:Task[]) =>
        setItems(models.map(m => ({
          id: m.id, title: m.title, status: m.status, updatedAt: m.updatedAt
        })))
      );
      return () => sub.unsubscribe?.();
    }
    repo.list().then(setItems);
  }, [repo]);

  return {
    items,
    add: (title: string) => repo.add(title),
    toggle: (id: string, done: boolean) => repo.toggle(id, done),
    remove: (id: string) => repo.remove(id),
  };
}
