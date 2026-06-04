export function auditMiddleware(req, res, next) {
  req.audit = {
    userId: req.headers['x-user-id'] || 'system',
    userName: req.headers['x-user-name'] || '系统',
  };
  next();
}
