export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.originalUrl} не найден` });
}

export function errorHandler(err, req, res, _next) {
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err.code === 'P2002') {
    return res.status(409).json({
      error: 'Запись с таким уникальным значением уже существует',
      target: err.meta?.target,
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Запрашиваемая запись не найдена' });
  }

  if (err.code === 'P2003') {
    return res.status(400).json({ error: 'Нарушение внешнего ключа или некорректный идентификатор связи' });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}
