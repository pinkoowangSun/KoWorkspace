import { Router } from 'express';
import multer from 'multer';
import Anthropic from '@anthropic-ai/sdk';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// POST /api/email/parse-file
router.post('/parse-file', upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'No file uploaded' });

  const ext = file.originalname.split('.').pop()?.toLowerCase() ?? '';

  try {
    let text = '';

    if (['xlsx', 'xls'].includes(ext)) {
      const XLSX = await import('xlsx');
      const wb = XLSX.default.read(file.buffer, { type: 'buffer' });
      text = wb.SheetNames.map(name => {
        const sheet = wb.Sheets[name];
        const csv = XLSX.default.utils.sheet_to_csv(sheet);
        return wb.SheetNames.length > 1 ? `=== ${name} ===\n${csv}` : csv;
      }).join('\n\n');
    } else if (ext === 'docx') {
      const mammoth = await import('mammoth');
      const result = await mammoth.default.extractRawText({ buffer: file.buffer });
      text = result.value;
    } else {
      // Treat as plain text
      text = file.buffer.toString('utf8');
    }

    res.json({ text });
  } catch (err) {
    res.status(500).json({ error: `Failed to parse file: ${err.message}` });
  }
});

// POST /api/email/generate
router.post('/generate', async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(400).json({
      error: 'ANTHROPIC_API_KEY not configured. Copy .env.example to .env, add your key, then restart the server.',
    });
  }

  const { formData, metricsText, exampleEmail } = req.body;

  try {
    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 2048,
      messages: [{ role: 'user', content: buildPrompt(formData, metricsText, exampleEmail) }],
    });

    const email = message.content[0]?.type === 'text' ? message.content[0].text : '';
    res.json({ email });
  } catch (err) {
    res.status(500).json({ error: `Generation failed: ${err.message}` });
  }
});

function buildPrompt(formData, metricsText, exampleEmail) {
  const lines = [
    'Generate a professional weekly status email using the information below.',
    '',
    `Project/Team: ${formData?.projectName || '(not specified)'}`,
    `Week: ${formData?.weekLabel || ''}`,
  ];

  if (formData?.progress?.trim()) {
    lines.push('', 'Project Progress:', formData.progress);
  }

  if (metricsText?.trim()) {
    lines.push('', 'Metrics Data (from uploaded file):', metricsText);
  } else if (formData?.metrics?.some(m => m.label)) {
    const rows = formData.metrics
      .filter(m => m.label)
      .map(m => `  ${m.label}: target=${m.target}, actual=${m.actual}, gap=${m.gap}`);
    lines.push('', 'Key Metrics:', ...rows);
  }

  if (formData?.rootCause?.trim()) {
    lines.push('', 'Root Cause Analysis:', formData.rootCause);
  }

  if (formData?.nextSteps?.trim()) {
    lines.push('', 'Next Steps:', formData.nextSteps);
  }

  if (formData?.additionalNotes?.trim()) {
    lines.push('', 'Additional Notes:', formData.additionalNotes);
  }

  if (exampleEmail?.trim()) {
    lines.push(
      '',
      '---',
      'Match the tone, structure, and style of this example email exactly:',
      '',
      exampleEmail
    );
  }

  lines.push(
    '',
    '---',
    'Write the complete email now, ready to send. Include a subject line at the top.'
  );

  return lines.join('\n');
}

export default router;
