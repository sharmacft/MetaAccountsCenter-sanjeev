export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
    errors: [],
  })
}

export function errorHandler(err, req, res, next) {
  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Duplicate value already exists.',
      errors: [],
    })
  }

  const status = err.statusCode || 500
  const message = err.message || 'Internal server error.'
  res.status(status).json({
    success: false,
    message,
    errors: err.errors || [],
  })
}
