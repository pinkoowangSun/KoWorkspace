import { useState } from 'react';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import type { EmailFormData, Metric } from '../types';

function defaultWeekLabel(): string {
  const now = new Date();
  const start = startOfWeek(now, { weekStartsOn: 1 });
  const end = endOfWeek(now, { weekStartsOn: 1 });
  return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`;
}

function newMetric(): Metric {
  return { id: crypto.randomUUID(), label: '', target: '', actual: '', gap: '' };
}

export function useEmailForm() {
  const [formData, setFormData] = useState<EmailFormData>({
    projectName: '',
    weekLabel: defaultWeekLabel(),
    progress: '',
    metrics: [newMetric()],
    rootCause: '',
    nextSteps: '',
    additionalNotes: '',
  });

  function updateField<K extends keyof EmailFormData>(key: K, value: EmailFormData[K]) {
    setFormData(prev => ({ ...prev, [key]: value }));
  }

  function addMetric() {
    setFormData(prev => ({ ...prev, metrics: [...prev.metrics, newMetric()] }));
  }

  function updateMetric(id: string, field: keyof Omit<Metric, 'id'>, value: string) {
    setFormData(prev => ({
      ...prev,
      metrics: prev.metrics.map(m => (m.id === id ? { ...m, [field]: value } : m)),
    }));
  }

  function removeMetric(id: string) {
    setFormData(prev => ({
      ...prev,
      metrics: prev.metrics.filter(m => m.id !== id),
    }));
  }

  return { formData, updateField, addMetric, updateMetric, removeMetric };
}
