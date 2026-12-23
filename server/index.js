import express from 'express';
import { fileURLToPath } from 'node:url';
import { extractText } from './extractText.js';
import { parseResume } from './parseResume.js';
import { validate } from './validate.js';
import { createStore } from './store.js';

const store = await createStore(process.env.MONGODB_URI);
const app = express();
app.use(express.static(fileURLToPath(new URL('../client/dist', import.meta.url))));

// The PDF is parsed in memory and never written to disk or the database.
app.post('/api/parse-resume', express.raw({ type: 'application/pdf', limit: '2mb' }), async (req, res) => {
  if (!Buffer.isBuffer(req.body) || req.body.subarray(0, 5).toString() !== '%PDF-') {
    return res.status(400).json({ message: 'Please upload a PDF file.' });
  }
  try {
    const text = await extractText(req.body);
    if (text.trim().length < 30) {
      return res.status(422).json({ message: 'No text found. Scanned PDFs are not supported, please fill the form manually.' });
    }
    res.json(parseResume(text));
  } catch {
    res.status(422).json({ message: 'Could not read this PDF. Please fill the form manually.' });
  }
});

app.post('/api/applications', express.json({ limit: '50kb' }), async (req, res) => {
  const errors = validate(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  res.status(201).json({ id: await store.save(req.body) });
});

app.use((err, _req, res, _next) => {
  const tooLarge = err.type === 'entity.too.large';
  res.status(tooLarge ? 413 : err.status || 500).json({ message: tooLarge ? 'File is larger than 2 MB.' : 'Something went wrong.' });
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`http://localhost:${port} (storage: ${store.type})`));
