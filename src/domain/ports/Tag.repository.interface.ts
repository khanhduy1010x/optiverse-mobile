import { Tag, TagInput } from '../entities/Tag.entity';

export interface ITagRepository {
  observeAll?(): any;
  list(): Promise<Tag[]>;
  get(id: string): Promise<Tag>;
  create(input: TagInput): Promise<{ tagId: string }>;
  update(id: string, input: TagInput): Promise<{ tagId: string }>;
  delete(id: string): Promise<void>;
}