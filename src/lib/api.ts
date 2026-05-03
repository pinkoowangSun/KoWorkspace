import type { Note, NoteMetadata, NoteData, EmailFormData } from '../types';

const BASE = '/api';

// ─── Notes ───────────────────────────────────────────────

export async function fetchNoteMetadata(): Promise<NoteMetadata[]> {
  const res = await fetch(`${BASE}/notes`);
  if (!res.ok) throw new Error('Failed to fetch notes');
  const data = await res.json() as { notes: NoteMetadata[] };
  return data.notes;
}

export async function fetchNote(date: string): Promise<Note | null> {
  const res = await fetch(`${BASE}/notes/${date}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch note');
  return res.json() as Promise<Note>;
}

export async function saveNote(date: string, data: NoteData): Promise<Note> {
  const res = await fetch(`${BASE}/notes/${date}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to save note');
  return res.json() as Promise<Note>;
}

export async function deleteNote(date: string): Promise<void> {
  const res = await fetch(`${BASE}/notes/${date}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete note');
}

// ─── Email ───────────────────────────────────────────────

export async function parseUploadedFile(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

  // Text-based formats: read directly in the browser
  if (['txt', 'csv', 'tsv', 'md', 'log', 'text'].includes(ext)) {
    return file.text();
  }

  // Binary formats: send to server for extraction
  const body = new FormData();
  body.append('file', file);
  const res = await fetch(`${BASE}/email/parse-file`, { method: 'POST', body });
  const data = await res.json() as { text?: string; error?: string };
  if (data.error) throw new Error(data.error);
  return data.text ?? '';
}

export async function generateEmailWithAI(payload: {
  formData: EmailFormData;
  metricsText: string;
  exampleEmail: string;
}): Promise<string> {
  const res = await fetch(`${BASE}/email/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json() as { email?: string; error?: string };
  if (data.error) throw new Error(data.error);
  return data.email ?? '';
}
