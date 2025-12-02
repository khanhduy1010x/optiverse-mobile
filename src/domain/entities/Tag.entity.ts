export type Tag = {
  id: string;
  title: string;
  color?: string;
  updatedAt: number;
};

export type TagInput = {
  title: string;
  color?: string;
};