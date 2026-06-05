import express from 'express';
import cors from 'cors';
import { initDB } from './db.js';
import { auditMiddleware } from './middleware/audit.js';
import routes from './routes/index.js';

const app = express();
const PORT = process.env.PORT || 3001;
const dbMode = process.env.DB_MODE === 'test' ? '🧪 TEST' : '🏭 PRODUCTION';

app.use(cors());
app.use(express.json());
app.use(auditMiddleware);

initDB();

app.use('/api', routes);

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`[${dbMode}] Server running on http://localhost:${PORT}`);
});
