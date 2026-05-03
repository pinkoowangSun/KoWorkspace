import type { Metric } from '../../types';

interface Props {
  metric: Metric;
  onChange: (field: keyof Omit<Metric, 'id'>, value: string) => void;
  onRemove: () => void;
  canRemove: boolean;
}

const cell =
  'border border-gray-200 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-violet-400 w-full bg-white';

export function MetricRow({ metric, onChange, onRemove, canRemove }: Props) {
  return (
    <div className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-2 items-center">
      <input
        className={cell}
        value={metric.label}
        onChange={e => onChange('label', e.target.value)}
        placeholder="Metric name"
      />
      <input
        className={cell}
        value={metric.target}
        onChange={e => onChange('target', e.target.value)}
        placeholder="Target"
      />
      <input
        className={cell}
        value={metric.actual}
        onChange={e => onChange('actual', e.target.value)}
        placeholder="Actual"
      />
      <input
        className={cell}
        value={metric.gap}
        onChange={e => onChange('gap', e.target.value)}
        placeholder="Gap / delta"
      />
      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove}
        className="text-gray-300 hover:text-red-400 disabled:opacity-20 text-xl leading-none transition-colors"
        title="Remove row"
      >
        ×
      </button>
    </div>
  );
}
