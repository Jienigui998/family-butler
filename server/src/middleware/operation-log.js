import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

export function logOperation({
  operationType,
  entityType,
  entityId = null,
  summary = '',
  detail = null,
  result = 'success',
  audit = { userId: 'system', userName: 'system' },
}) {
  try {
    db.prepare(`INSERT INTO sys_operation_log (id, operation_type, entity_type, entity_id, summary, detail, result, user_id, user_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      uuidv4(),
      operationType,
      entityType,
      entityId,
      summary,
      detail ? (typeof detail === 'string' ? detail : JSON.stringify(detail)) : null,
      result,
      audit.userId,
      audit.userName,
    );
  } catch (err) {
    console.error('写入操作日志失败:', err);
  }
}
