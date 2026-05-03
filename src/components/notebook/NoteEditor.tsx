import { useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import type { JSONContent } from '@tiptap/core';
import { format, parseISO } from 'date-fns';
import { NoteEditorToolbar } from './NoteEditorToolbar';
import { EmotionPicker } from './EmotionPicker';
import type { Note, NoteData } from '../../types';

const AUTOSAVE_MS = 800;

interface Props {
  date: string;
  initialNote: Pick<Note, 'title' | 'emotion' | 'content'> | null;
  onSave: (data: NoteData) => Promise<void>;
  onClose: () => void;
}

export function NoteEditor({ date, initialNote, onSave, onClose }: Props) {
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [title, setTitle] = useState(initialNote?.title ?? '');
  const [emotion, setEmotion] = useState(initialNote?.emotion ?? '');

  // Use refs so setTimeout closure always reads latest values
  const titleRef = useRef(initialNote?.title ?? '');
  const emotionRef = useRef(initialNote?.emotion ?? '');
  const saveTimeout = useRef<ReturnType<typeof setTimeout>>();

  function scheduleSave(t: string, e: string, content: JSONContent) {
    setSaveStatus('saving');
    clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(async () => {
      await onSave({
        title: t.trim() || undefined,
        emotion: e || undefined,
        content,
      });
      setSaveStatus('saved');
    }, AUTOSAVE_MS);
  }

  const editor = useEditor({
    extensions: [
      StarterKit,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: 'Start writing — notes save automatically.' }),
    ],
    content: initialNote?.content ?? undefined,
    onUpdate: ({ editor: e }) => {
      scheduleSave(titleRef.current, emotionRef.current, e.getJSON());
    },
  });

  const handleTitleChange = (newTitle: string) => {
    titleRef.current = newTitle;
    setTitle(newTitle);
    if (editor) scheduleSave(newTitle, emotionRef.current, editor.getJSON());
  };

  const handleEmotionChange = (newEmotion: string) => {
    emotionRef.current = newEmotion;
    setEmotion(newEmotion);
    if (editor) scheduleSave(titleRef.current, newEmotion, editor.getJSON());
  };

  useEffect(() => {
    return () => clearTimeout(saveTimeout.current);
  }, []);

  const formattedDate = format(parseISO(date), 'EEEE, MMMM d, yyyy');

  return (
    <div className="flex flex-col h-full">
      {/* Header: date + close + save status */}
      <div className="flex items-center justify-between px-5 py-3 border-b flex-shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            title="Collapse editor"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
          <span className="text-sm font-medium text-gray-600">{formattedDate}</span>
        </div>
        <span className="text-xs text-gray-400 w-14 text-right">
          {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'Saved' : ''}
        </span>
      </div>

      {/* Title input */}
      <div className="px-5 pt-4 pb-2 border-b flex-shrink-0">
        <input
          type="text"
          value={title}
          onChange={e => handleTitleChange(e.target.value)}
          placeholder="Note title (optional)"
          className="w-full text-lg font-semibold text-gray-800 placeholder-gray-300 focus:outline-none bg-transparent"
        />
      </div>

      {/* Emotion picker */}
      <div className="px-5 py-2 border-b bg-gray-50/60 flex-shrink-0">
        <EmotionPicker value={emotion} onChange={handleEmotionChange} />
      </div>

      {/* Toolbar */}
      {editor && <NoteEditorToolbar editor={editor} />}

      {/* Editor area */}
      <div className="flex-1 overflow-auto px-5 py-4">
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  );
}
