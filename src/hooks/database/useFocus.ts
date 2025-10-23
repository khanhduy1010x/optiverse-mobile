import { useEffect, useState } from 'react';
import { container } from '@/depend_inject/container';
import { FocusSession } from '@/domain/entities/Focus.entity';

export function useFocus() {
  const repo = container.focusRepo;
  const [items, setItems] = useState<FocusSession[]>([]);

  useEffect(() => {
    const obs = repo.observeAll?.();
    if (obs?.subscribe) {
      const sub = obs.subscribe((models: FocusSession[]) => setItems(models));
      return () => sub.unsubscribe?.();
    }
    repo.list().then(setItems);
  }, [repo]);

  return {
    items,
    getList: () => repo.list(),
    remove: (id: string) => repo.delete(id),
  };
}