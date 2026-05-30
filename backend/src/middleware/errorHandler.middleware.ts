import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isDev = process.env.NODE_ENV === 'development';

  // Known operational errors
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(isDev && { stack: err.stack }),
    });
    return;
  }

  // Prisma unique constraint violation (duplicate email, etc.)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const field = (err.meta?.target as string[])?.join(', ') ?? 'field';
      res.status(409).json({ success: false, message: `${field} already exists` });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ success: false, message: 'Record not found' });
      return;
    }
    logger.error(`Prisma error [${err.code}]:`, err.message);
    res.status(400).json({
      success: false,
      message: isDev ? `Database error: ${err.message}` : 'Database operation failed',
    });
    return;
  }

  // Prisma DB unreachable / not migrated
  if (err instanceof Prisma.PrismaClientInitializationError) {
    logger.error('Database connection failed:', err.message);
    res.status(503).json({
      success: false,
      message: isDev
        ? `Cannot connect to database: ${err.message}`
        : 'Service unavailable — database connection failed',
    });
    return;
  }

  // Prisma invalid query (bad data types, missing required fields)
  if (err instanceof Prisma.PrismaClientValidationError) {
    logger.error('Prisma validation error:', err.message);
    res.status(400).json({
      success: false,
      message: isDev ? err.message : 'Invalid data provided',
    });
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({ success: false, message: 'Invalid token' });
    return;
  }
  if (err.name === 'TokenExpiredError') {
    res.status(401).json({ success: false, message: 'Token expired' });
    return;
  }

  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: isDev ? err.message : 'Internal server error',
    ...(isDev && { stack: err.stack }),
  });
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ success: false, message: 'Route not found' });
}
