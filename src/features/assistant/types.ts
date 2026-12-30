export type Row = { label: string; value: string; detail?: string; percent?: number; tone?: 'positive' | 'negative' | 'warning' };

export type Action = {
  id: number;
  status: 'pending' | 'executed' | 'rejected' | 'expired';
  title: string;
  rows: Row[];
  warnings: string[];
  note: string | null;
};

export type Message = {
  id: number | string;
  role: 'user' | 'assistant';
  content: string;
  card: { title: string; rows: Row[] } | null;
  action: Action | null;
};

export type Conversation = { id: number; title: string };

/** `allowed` is the administrator's say; the rest is the user's own. */
export type Preferences = { allowed: boolean; enabled: boolean; auto_save: boolean; voice_enabled: boolean };

type Count = { used: number; limit: number | null };
export type Usage = { messages: Count; tokens: Count; resets_at: string };
