import type { EmailFormData } from '../types';

export function generateEmailText(data: EmailFormData): string {
  const div = '─'.repeat(52);

  const metricsBlock =
    data.metrics.length > 0 && data.metrics.some(m => m.label)
      ? [
          'Metric                  | Target      | Actual      | Gap',
          '-'.repeat(58),
          ...data.metrics
            .filter(m => m.label)
            .map(m => {
              const label = m.label.padEnd(23);
              const target = (m.target || '—').padEnd(12);
              const actual = (m.actual || '—').padEnd(12);
              return `${label} | ${target} | ${actual} | ${m.gap || '—'}`;
            }),
        ].join('\n')
      : '(No metrics added)';

  const lines: string[] = [
    `Subject: Weekly Update | ${data.projectName || '[Project Name]'} | ${data.weekLabel}`,
    '',
    'Hi Team,',
    '',
    `Here's the weekly update for ${data.weekLabel}.`,
    '',
    div,
    '📊  PROJECT PROGRESS',
    div,
    data.progress.trim() || '(No updates provided)',
    '',
    div,
    '📈  KEY METRICS',
    div,
    metricsBlock,
    '',
    div,
    '🔍  ROOT CAUSE ANALYSIS',
    div,
    data.rootCause.trim() || '(No root cause analysis provided)',
    '',
    div,
    '🎯  NEXT STEPS',
    div,
    data.nextSteps.trim() || '(No next steps provided)',
  ];

  if (data.additionalNotes.trim()) {
    lines.push('', div, '📝  ADDITIONAL NOTES', div, data.additionalNotes.trim());
  }

  lines.push('', 'Best regards,');

  return lines.join('\n');
}
