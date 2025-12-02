import { useEffect, useState } from 'react';
import { container } from '@/depend_inject/container';
import { FocusSession } from '@/domain/entities/Focus.entity';

export function useFocus() {
  const repo = container.focusRepo;
  const [items, setItems] = useState<FocusSession[]>([]);

  useEffect(() => {
    const obs = repo.observeAll?.();
    if (obs?.subscribe) {
      const sub = obs.subscribe((models: any[]) => {
        (async () => {
          try {
            // Ensure sessions include related tags by delegating to repository list()
            const list = await repo.list();
            setItems(list);
          } catch {
            // Fallback: set raw models if list() fails
            setItems(models as any);
          }
        })();
      });
      return () => sub.unsubscribe?.();
    }
    repo.list().then(setItems);
  }, [repo]);

  return {
    items,
    getList: () => repo.list().then((list) => { setItems(list); return list; }),
    getTags: (id: string) => repo.getTags(id),
    updateTags: (id: string, tagIds: string[]) => repo.updateTags(id, tagIds),
    remove: (id: string) => repo.delete(id),
  };
}