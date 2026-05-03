import { Router } from 'express';
import { readFileSync, writeFileSync, unlinkSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const router = Router();

const dir = req => req.app.locals.sparklesDir;
const notePath = (req, date) => join(dir(req), `${date}.json`);

function isValidDate(str) {
  return /^\d{4}-\d{2}-\d{2}$/.test(str);
}

// GET /api/notes — list metadata (date, title, emotion) for all notes
router.get('/', (req, res) => {
  const files = readdirSync(dir(req)).filter(f => f.endsWith('.json'));
  const notes = files
    .map(f => {
      try {
        const note = JSON.parse(readFileSync(join(dir(req), f), 'utf8'));
        return { date: note.date, title: note.title, emotion: note.emotion };
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date));
  res.json({ notes });
});

// GET /api/notes/:date
router.get('/:date', (req, res) => {
  const { date } = req.params;
  if (!isValidDate(date)) return res.status(400).json({ error: 'Invalid date format' });

  const fp = notePath(req, date);
  if (!existsSync(fp)) return res.status(404).json({ error: 'Note not found' });
  res.json(JSON.parse(readFileSync(fp, 'utf8')));
});

// PUT /api/notes/:date — upsert
router.put('/:date', (req, res) => {
  const { date } = req.params;
  if (!isValidDate(date)) return res.status(400).json({ error: 'Invalid date format' });

  const { content, title, emotion } = req.body;
  const note = {
    date,
    updatedAt: new Date().toISOString(),
    ...(title ? { title } : {}),
    ...(emotion ? { emotion } : {}),
    content,
  };
  writeFileSync(notePath(req, date), JSON.stringify(note, null, 2));
  res.json(note);
});

// DELETE /api/notes/:date
router.delete('/:date', (req, res) => {
  const { date } = req.params;
  if (!isValidDate(date)) return res.status(400).json({ error: 'Invalid date format' });

  const fp = notePath(req, date);
  if (!existsSync(fp)) return res.status(404).json({ error: 'Note not found' });
  unlinkSync(fp);
  res.status(204).send();
});

export default router;
