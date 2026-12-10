export function parseIdParam(paramName = 'id') {
  return (req, res, next) => {
    const raw = req.params[paramName];
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: `Параметр ${paramName} должен быть положительным целым числом` });
    }
    req.params[paramName] = id;
    return next();
  };
}
