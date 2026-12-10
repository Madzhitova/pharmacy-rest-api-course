import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import apiRouter from './routes/index.js';
import { requireAuth } from './middleware/auth.middleware.js';
import { requireRole } from './middleware/role.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');
const imagesDir = path.resolve(publicDir, 'images');

fs.mkdirSync(imagesDir, { recursive: true });

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(publicDir));

app.post('/api/upload', requireAuth, requireRole('admin'), (req, res, next) => {
  try {
    const { fileName, dataUrl } = req.body || {};
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      const err = new Error('Ожидается изображение в формате data:image/*');
      err.statusCode = 400;
      throw err;
    }

    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
    if (!match) {
      const err = new Error('Поддерживаются форматы JPG, PNG, WEBP, GIF');
      err.statusCode = 400;
      throw err;
    }

    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const baseName = String(fileName || 'product')
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'product';

    const uniqueName = `${baseName}-${Date.now()}.${ext}`;
    const targetPath = path.join(imagesDir, uniqueName);
    fs.writeFileSync(targetPath, Buffer.from(match[2], 'base64'));

    return res.status(201).json({ imageUrl: `/images/${uniqueName}` });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'pharmacy-rest-api' });
});

app.use('/api', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
