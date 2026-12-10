export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Недостаточно прав для выполнения операции',
        requiredRole: allowedRoles,
        currentRole: req.user.role,
      });
    }
    return next();
  };
}
