const EMOTIONS = [
  { emoji: '🌟', label: 'Amazing' },
  { emoji: '🎉', label: 'Excited' },
  { emoji: '😊', label: 'Happy' },
  { emoji: '💪', label: 'Productive' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '🤔', label: 'Thoughtful' },
  { emoji: '😐', label: 'Neutral' },
  { emoji: '😔', label: 'Sad' },
  { emoji: '😰', label: 'Stressed' },
  { emoji: '😤', label: 'Frustrated' },
];

interface Props {
  value: string;
  onChange: (emotion: string) => void;
}

export function EmotionPicker({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-1 flex-wrap">
      <span className="text-xs text-gray-400 mr-0.5 select-none">Mood</span>
      {EMOTIONS.map(({ emoji, label }) => (
        <button
          key={emoji}
          title={label}
          type="button"
          onClick={() => onChange(value === emoji ? '' : emoji)}
          className={[
            'w-7 h-7 rounded-lg text-base flex items-center justify-center transition-all',
            value === emoji
              ? 'bg-violet-100 ring-2 ring-violet-400 scale-110'
              : 'hover:bg-gray-100 hover:scale-110',
          ].join(' ')}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
