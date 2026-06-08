import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB } from './db.js';
import { auditMiddleware } from './middleware/audit.js';
import routes from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;
const dbMode = process.env.DB_MODE === 'test' ? '🧪 TEST' : '🏭 PRODUCTION';
const isProduction = process.env.NODE_ENV === 'production';

app.use(cors());
app.use(express.json());
app.use(auditMiddleware);

initDB();

app.use('/api', routes);

if (isProduction) {
  const clientDist = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`[${dbMode}] Server running on http://0.0.0.0:${PORT}`);
  if (isProduction) {
    console.log(`[${dbMode}] Serving frontend from client/dist`);
  }
});
