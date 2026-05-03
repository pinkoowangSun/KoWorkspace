import { useRef, type ReactNode } from 'react';
import type { EmailFormData, Metric } from '../../types';
import { MetricRow } from './MetricRow';
import { parseUploadedFile } from '../../lib/api';

const ACCEPTED_FORMATS = '.txt,.csv,.tsv,.md,.xlsx,.xls,.docx';

interface Props {
  formData: EmailFormData;
  onUpdate: <K extends keyof EmailFormData>(key: K, value: EmailFormData[K]) => void;
  onAddMetric: () => void;
  onUpdateMetric: (id: string, field: keyof Omit<Metric, 'id'>, value: string) => void;
  onRemoveMetric: (id: string) => void;
  metricsText: string;
  onMetricsTextChange: (text: string) => void;
  exampleEmail: string;
  onExampleEmailChange: (text: string) => void;
}

const label = 'block text-sm font-medium text-gray-700 mb-1.5';
const required = <span className="text-red-400 ml-0.5">*</span>;
const input = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white';
const textarea = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none bg-white leading-relaxed';

function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="mb-5">
      <label className={label}>{title}</label>
      {children}
    </div>
  );
}

// Upload component that reads a file and returns its text content
function TextFileUpload({ label: btnLabel, onText }: { label: string; onText: (text: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className="flex items-center gap-1.5 text-xs text-violet-600 hover:text-violet-700 border border-violet-200 hover:border-violet-400 rounded-md px-2.5 py-1.5 transition-colors"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
        </svg>
        {btnLabel}
      </button>
      <input
        ref={ref}
        type="file"
        accept={ACCEPTED_FORMATS}
        className="hidden"
        onChange={async e => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            const text = await parseUploadedFile(file);
            onText(text);
          } catch (err) {
            alert(`Could not read file: ${(err as Error).message}`);
          }
          e.target.value = '';
        }}
      />
    </>
  );
}

export function EmailForm({
  formData,
  onUpdate,
  onAddMetric,
  onUpdateMetric,
  onRemoveMetric,
  metricsText,
  onMetricsTextChange,
  exampleEmail,
  onExampleEmailChange,
}: Props) {
  return (
    <form onSubmit={e => e.preventDefault()}>
      {/* Project + Week */}
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div>
          <label className={label}>Project / Team</label>
          <input className={input} value={formData.projectName} onChange={e => onUpdate('projectName', e.target.value)} placeholder="e.g. Data Platform" />
        </div>
        <div>
          <label className={label}>Week</label>
          <input className={input} value={formData.weekLabel} onChange={e => onUpdate('weekLabel', e.target.value)} />
        </div>
      </div>

      <Section title="Project Progress">
        <textarea className={textarea} rows={4} value={formData.progress} onChange={e => onUpdate('progress', e.target.value)} placeholder="What was accomplished this week?" />
      </Section>

      {/* Key Metrics */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <label className={`${label} mb-0`}>
            Key Metrics <span className="text-xs text-gray-400 font-normal ml-1">(Target{required} and Actual{required} are required)</span>
          </label>
          <TextFileUpload label="Upload file" onText={onMetricsTextChange} />
        </div>

        {/* Manual table */}
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-2 mb-1.5 px-0.5">
          {['Metric', <>Target{required}</>, <>Actual{required}</>, 'Gap / delta', ''].map((h, i) => (
            <span key={i} className="text-xs text-gray-400 font-medium">{h}</span>
          ))}
        </div>
        <div className="space-y-2">
          {formData.metrics.map(metric => (
            <MetricRow
              key={metric.id}
              metric={metric}
              onChange={(field, value) => onUpdateMetric(metric.id, field, value)}
              onRemove={() => onRemoveMetric(metric.id)}
              canRemove={formData.metrics.length > 1}
            />
          ))}
        </div>
        <button type="button" onClick={onAddMetric} className="mt-2 text-sm text-violet-600 hover:text-violet-700 font-medium">
          + Add row
        </button>

        {/* File content textarea */}
        {metricsText && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-400">Uploaded metrics content (editable)</span>
              <button type="button" onClick={() => onMetricsTextChange('')} className="text-xs text-gray-400 hover:text-red-400">Clear</button>
            </div>
            <textarea
              className={`${textarea} font-mono text-xs`}
              rows={5}
              value={metricsText}
              onChange={e => onMetricsTextChange(e.target.value)}
            />
          </div>
        )}
      </div>

      <Section title="Root Cause Analysis">
        <textarea className={textarea} rows={3} value={formData.rootCause} onChange={e => onUpdate('rootCause', e.target.value)} placeholder="What drove the gaps? What blocked progress?" />
      </Section>

      <Section title="Next Steps">
        <textarea className={textarea} rows={3} value={formData.nextSteps} onChange={e => onUpdate('nextSteps', e.target.value)} placeholder="Action items and owners for next week." />
      </Section>

      <Section title="Additional Notes (optional)">
        <textarea className={textarea} rows={2} value={formData.additionalNotes} onChange={e => onUpdate('additionalNotes', e.target.value)} placeholder="Risks, dependencies, shout-outs…" />
      </Section>

      {/* Email example upload */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <label className={`${label} mb-0`}>Email Example <span className="text-xs text-gray-400 font-normal ml-1">(optional — upload for AI to match your style)</span></label>
          <TextFileUpload label="Upload example" onText={onExampleEmailChange} />
        </div>
        {exampleEmail ? (
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-400">Example email (editable)</span>
              <button type="button" onClick={() => onExampleEmailChange('')} className="text-xs text-gray-400 hover:text-red-400">Clear</button>
            </div>
            <textarea
              className={`${textarea} font-mono text-xs`}
              rows={6}
              value={exampleEmail}
              onChange={e => onExampleEmailChange(e.target.value)}
            />
          </div>
        ) : (
          <p className="text-xs text-gray-400 italic">No example uploaded yet. Upload one and click "Generate with AI" to let Claude write the email in your style.</p>
        )}
      </div>
    </form>
  );
}
