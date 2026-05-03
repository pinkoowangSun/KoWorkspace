import { useState } from 'react';
import { useEmailForm } from '../hooks/useEmailForm';
import { EmailForm } from '../components/weekly-email/EmailForm';
import { EmailPreview } from '../components/weekly-email/EmailPreview';

export function WeeklyEmailPage() {
  const { formData, updateField, addMetric, updateMetric, removeMetric } = useEmailForm();
  const [metricsText, setMetricsText] = useState('');
  const [exampleEmail, setExampleEmail] = useState('');

  return (
    <div className="flex h-full overflow-hidden">
      {/* Form */}
      <div className="flex-1 overflow-auto border-r bg-white">
        <div className="p-6 max-w-2xl">
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-gray-800">Weekly Email</h1>
            <p className="text-sm text-gray-400 mt-0.5">
              Fill in the sections or upload files, then copy or generate with AI.
            </p>
          </div>
          <EmailForm
            formData={formData}
            onUpdate={updateField}
            onAddMetric={addMetric}
            onUpdateMetric={updateMetric}
            onRemoveMetric={removeMetric}
            metricsText={metricsText}
            onMetricsTextChange={setMetricsText}
            exampleEmail={exampleEmail}
            onExampleEmailChange={setExampleEmail}
          />
        </div>
      </div>

      {/* Preview */}
      <div className="flex-1 overflow-auto bg-gray-50">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Preview</h2>
          <EmailPreview
            formData={formData}
            metricsText={metricsText}
            exampleEmail={exampleEmail}
          />
        </div>
      </div>
    </div>
  );
}
