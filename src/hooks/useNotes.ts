import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { fetchNoteMetadata, fetchNote, saveNote } from '../lib/api';
import type { Note, NoteMetadata, NoteData } from '../types';

export function useNotes() {
  const [noteMetadata, setNoteMetadata] = useState<NoteMetadata[]>([]);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    format(new Date(), 'yyyy-MM-dd')
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNoteMetadata().then(setNoteMetadata).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchNote(selectedDate)
      .then(setCurrentNote)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedDate]);

  const onSave = useCallback(
    async (data: NoteData) => {
      const saved = await saveNote(selectedDate, data);
      setCurrentNote(saved);
      const updated: NoteMetadata = {
        date: selectedDate,
        title: data.title,
        emotion: data.emotion,
      };
      setNoteMetadata(prev =>
        prev.some(m => m.date === selectedDate)
          ? prev.map(m => (m.date === selectedDate ? updated : m))
          : [...prev, updated]
      );
    },
    [selectedDate]
  );

  return { noteMetadata, currentNote, selectedDate, setSelectedDate, onSave, loading };
}
