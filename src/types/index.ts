import type { JSONContent } from '@tiptap/core';

export interface Note {
  date: string;
  updatedAt: string;
  title?: string;
  emotion?: string;
  content: JSONContent;
}

/** Lightweight shape returned by GET /api/notes (no content) */
export interface NoteMetadata {
  date: string;
  title?: string;
  emotion?: string;
}

/** Payload sent to PUT /api/notes/:date */
export interface NoteData {
  title?: string;
  emotion?: string;
  content: JSONContent;
}

export interface Metric {
  id: string;
  label: string;
  target: string;
  actual: string;
  gap: string;
}

export interface EmailFormData {
  projectName: string;
  weekLabel: string;
  progress: string;
  metrics: Metric[];
  rootCause: string;
  nextSteps: string;
  additionalNotes: string;
}
