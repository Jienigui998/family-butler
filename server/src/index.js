import express from 'express';
import cors from 'cors';
import { initDB } from './db.js';
import { auditMiddleware } from './middleware/audit.js';
import routes from './routes/index.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(auditMiddleware);

initDB();

app.use('/api', routes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
