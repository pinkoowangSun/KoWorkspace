import { useState } from 'react';
import { generateEmailText } from '../../lib/emailTemplate';
import type { EmailFormData } from '../../types';

interface Props {
  formData: EmailFormData;
  metricsText: string;
  exampleEmail: string;
}

export function EmailPreview({ formData, metricsText, exampleEmail }: Props) {
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiEmail, setAiEmail] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const displayText = aiEmail ?? generateEmailText(formData);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setAiError(null);
    try {
      const res = await fetch('/api/email/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData, metricsText, exampleEmail }),
      });
      const data = await res.json() as { email?: string; error?: string };
      if (data.error) throw new Error(data.error);
      setAiEmail(data.email ?? '');
    } catch (err) {
      setAiError((err as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const canGenerate = !!(formData.projectName || metricsText || formData.progress);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50 gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">
            {aiEmail ? (
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-violet-500 inline-block" />
                AI Generated
              </span>
            ) : 'Template Preview'}
          </span>
          {aiEmail && (
            <button
              onClick={() => setAiEmail(null)}
              className="text-xs text-gray-400 hover:text-gray-600 underline"
            >
              Reset to template
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleGenerate}
            disabled={generating || !canGenerate}
            title={!canGenerate ? 'Fill in at least one field first' : 'Generate email with Claude AI'}
            className={[
              'flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg font-medium transition-all',
              generating || !canGenerate
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-violet-100 text-violet-700 hover:bg-violet-200',
            ].join(' ')}
          >
            {generating ? (
              <>
                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating…
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
                Generate with AI
              </>
            )}
          </button>
          <button
            onClick={handleCopy}
            className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-all ${
              copied ? 'bg-green-500 text-white' : 'bg-violet-600 text-white hover:bg-violet-700'
            }`}
          >
            {copied ? '✓ Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Error banner */}
      {aiError && (
        <div className="px-4 py-2 bg-red-50 border-b border-red-100 text-xs text-red-600">
          {aiError.includes('ANTHROPIC_API_KEY') ? (
            <>No API key found. Copy <code>.env.example</code> to <code>.env</code> and add your <code>ANTHROPIC_API_KEY</code>, then restart the server.</>
          ) : aiError}
        </div>
      )}

      {/* Preview body */}
      <pre className="p-5 text-sm font-mono text-gray-700 whitespace-pre-wrap leading-relaxed overflow-auto max-h-[calc(100vh-240px)]">
        {displayText}
      </pre>
    </div>
  );
}
