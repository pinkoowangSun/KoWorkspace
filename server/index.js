// Load .env if present (ANTHROPIC_API_KEY etc.)
try { process.loadEnvFile('.env'); } catch { /* .env is optional */ }

import express from 'express';
import cors from 'cors';
import { mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import notesRouter from './routes/notes.js';
import emailRouter from './routes/email.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SPARKLES_DIR = join(__dirname, '..', 'Sparkles');

mkdirSync(SPARKLES_DIR, { recursive: true });

const app = express();
app.use(cors());
app.use(express.json());

app.locals.sparklesDir = SPARKLES_DIR;

app.use('/api/notes', notesRouter);
app.use('/api/email', emailRouter);

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`API    →  http://localhost:${PORT}`);
  console.log(`Notes  →  ${SPARKLES_DIR}`);
  console.log(`AI     →  ${process.env.ANTHROPIC_API_KEY ? '✓ API key loaded' : '✗ No API key (add to .env to enable AI generation)'}`);
});
