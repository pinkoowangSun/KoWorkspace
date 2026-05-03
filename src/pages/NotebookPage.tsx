import { useState, useRef, useEffect, useCallback } from 'react';
import { useNotes } from '../hooks/useNotes';
import { CalendarView } from '../components/notebook/CalendarView';
import { NoteEditor } from '../components/notebook/NoteEditor';

const MIN_CAL_W = 240;
const MAX_CAL_W = 480;
const DEFAULT_CAL_W = 300;

export function NotebookPage() {
  const { noteMetadata, currentNote, selectedDate, setSelectedDate, onSave, loading } =
    useNotes();

  const [calW, setCalW] = useState(DEFAULT_CAL_W);
  const [calOpen, setCalOpen] = useState(true);
  const [editorOpen, setEditorOpen] = useState(true);

  const dragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartW = useRef(0);

  const onDragStart = useCallback((e: React.MouseEvent) => {
    dragging.current = true;
    dragStartX.current = e.clientX;
    dragStartW.current = calW;
    e.preventDefault();
  }, [calW]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragging.current) return;
      const next = Math.max(MIN_CAL_W, Math.min(MAX_CAL_W, dragStartW.current + e.clientX - dragStartX.current));
      setCalW(next);
    };
    const onUp = () => { dragging.current = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  return (
    <div className="flex h-full overflow-hidden">

      {/* ── Calendar panel ── */}
      {calOpen ? (
        <div
          style={{ width: calW }}
          className="flex-shrink-0 border-r bg-white overflow-hidden flex flex-col"
        >
          <CalendarView
            noteMetadata={noteMetadata}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onClose={() => setCalOpen(false)}
          />
        </div>
      ) : (
        /* Collapsed strip */
        <button
          onClick={() => setCalOpen(true)}
          title="Open calendar"
          className="w-7 flex-shrink-0 border-r bg-gray-50 hover:bg-violet-50 hover:border-violet-200 flex items-center justify-center transition-colors group"
        >
          <svg className="w-3.5 h-3.5 text-gray-400 group-hover:text-violet-500" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </button>
      )}

      {/* ── Drag handle (only when calendar open) ── */}
      {calOpen && (
        <div
          onMouseDown={onDragStart}
          className="w-1 flex-shrink-0 cursor-col-resize bg-transparent hover:bg-violet-300 transition-colors"
          title="Drag to resize"
        />
      )}

      {/* ── Editor panel ── */}
      {editorOpen ? (
        <div className="flex-1 bg-white overflow-hidden flex flex-col min-w-0">
          {loading ? (
            <div className="flex items-center justify-center h-full text-gray-300 text-sm">
              Loading…
            </div>
          ) : (
            <NoteEditor
              key={selectedDate}
              date={selectedDate}
              initialNote={
                currentNote
                  ? { title: currentNote.title, emotion: currentNote.emotion, content: currentNote.content }
                  : null
              }
              onSave={onSave}
              onClose={() => setEditorOpen(false)}
            />
          )}
        </div>
      ) : (
        /* Collapsed editor strip */
        <button
          onClick={() => setEditorOpen(true)}
          title="Open editor"
          className="flex-1 flex items-center justify-center bg-gray-50 hover:bg-violet-50 transition-colors group"
        >
          <div className="flex items-center gap-2 text-gray-400 group-hover:text-violet-500">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            <span className="text-sm">Open editor</span>
          </div>
        </button>
      )}
    </div>
  );
}
