export type CaseFile = {
  id: string;
  date: string; // ISO date
  title: string;
  summary: string;
  tags: string[];
  fileUrl?: string;
};

export type Track = {
  id:string;
  title: string;
  artist: string;
  cover?: string;
  url?: string; // stream lub plik
  description?: string;
  playlist?: string;
};

export type Comment = {
  id: string;
  name: string;
  message: string;
  createdAt: number;
  reactions: { up: number; down: number; laugh: number; angry: number };
};
