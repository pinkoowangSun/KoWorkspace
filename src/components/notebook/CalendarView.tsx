import { useState } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  addMonths,
  subMonths,
  isToday,
  parseISO,
  isSameDay,
} from 'date-fns';
import type { NoteMetadata } from '../../types';

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

interface Props {
  noteMetadata: NoteMetadata[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onClose: () => void;
}

/** Panel-collapse icon — visually distinct from a nav chevron */
function CollapseIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2.5" strokeLinejoin="round" />
      <path strokeLinecap="round" d="M9 3v18" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 9l-3 3 3 3" />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}

export function CalendarView({ noteMetadata, selectedDate, onSelectDate, onClose }: Props) {
  const [viewDate, setViewDate] = useState(() => new Date());

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startOffset = getDay(monthStart);

  const metaMap = new Map(noteMetadata.map(m => [m.date, m]));
  const selectedDateObj = parseISO(selectedDate);

  const notesThisMonth = noteMetadata.filter(m =>
    m.date.startsWith(format(viewDate, 'yyyy-MM'))
  ).length;

  return (
    <div className="flex flex-col h-full overflow-hidden select-none">

      {/* ── Header ── */}
      <div className="flex items-center gap-1 px-3 py-3 border-b flex-shrink-0">
        <button
          onClick={onClose}
          title="Collapse calendar"
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <CollapseIcon />
        </button>

        <div className="flex-1 flex items-center justify-between pl-1">
          <button
            onClick={() => setViewDate(d => subMonths(d, 1))}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
          >
            <ChevronLeft />
          </button>

          <span className="text-sm font-semibold text-gray-800 tracking-tight">
            {format(viewDate, 'MMMM yyyy')}
          </span>

          <button
            onClick={() => setViewDate(d => addMonths(d, 1))}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
          >
            <ChevronRight />
          </button>
        </div>
      </div>

      {/* ── Day-of-week letters ── */}
      <div className="grid grid-cols-7 px-3 pt-3 pb-1 flex-shrink-0">
        {DAY_LETTERS.map((d, i) => (
          <div
            key={i}
            className="text-center text-[11px] font-semibold text-gray-400 tracking-widest uppercase"
          >
            {d}
          </div>
        ))}
      </div>

      {/* ── Day grid ── */}
      <div className="grid grid-cols-7 gap-1 px-3 pb-3 overflow-y-auto">
        {/* Leading empty cells */}
        {Array.from({ length: startOffset }).map((_, i) => (
          <div key={`off-${i}`} className="h-[60px]" />
        ))}

        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isSelected = isSameDay(day, selectedDateObj);
          const isTodayDate = isToday(day);
          const meta = metaMap.get(dateStr);
          const hasNote = !!meta;

          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={[
                'relative flex flex-col h-[60px] rounded-xl overflow-hidden transition-all duration-150',
                isSelected
                  ? 'bg-violet-600 shadow-md shadow-violet-200/60'
                  : isTodayDate
                  ? 'ring-2 ring-violet-400 ring-inset hover:bg-violet-50'
                  : hasNote
                  ? 'bg-violet-50 hover:bg-violet-100'
                  : 'hover:bg-gray-100',
              ].join(' ')}
            >
              {/* Day number + emotion row */}
              <div className="flex items-start justify-between px-1.5 pt-1.5">
                {/* Number — filled circle when today */}
                <span
                  className={[
                    'w-6 h-6 flex items-center justify-center rounded-full text-xs font-semibold leading-none',
                    isTodayDate && !isSelected
                      ? 'bg-violet-600 text-white'
                      : isSelected
                      ? 'text-white'
                      : 'text-gray-800',
                  ].join(' ')}
                >
                  {format(day, 'd')}
                </span>

                {/* Emotion emoji */}
                {meta?.emotion && (
                  <span className="text-sm leading-none pt-0.5 pr-0.5">{meta.emotion}</span>
                )}
              </div>

              {/* Bottom content */}
              <div className="flex-1 flex flex-col justify-end px-1.5 pb-1.5">
                {meta?.title ? (
                  <span
                    className={[
                      'text-[10px] font-medium leading-tight truncate block',
                      isSelected ? 'text-white/85' : 'text-violet-700',
                    ].join(' ')}
                  >
                    {meta.title}
                  </span>
                ) : hasNote && !meta?.emotion ? (
                  /* Dot — note exists but no title/emotion */
                  <div className="flex justify-center mb-0.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-white/60' : 'bg-violet-400'
                      }`}
                    />
                  </div>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Footer ── */}
      <div className="mt-auto px-4 py-2.5 border-t flex-shrink-0">
        <p className="text-xs text-gray-400">
          {notesThisMonth === 0
            ? 'No notes this month'
            : `${notesThisMonth} ${notesThisMonth === 1 ? 'note' : 'notes'} this month`}
        </p>
      </div>
    </div>
  );
}
