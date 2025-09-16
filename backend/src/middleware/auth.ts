import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, JWTPayload } from '@/types';
import { db } from '@/services/database';

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Access token is required',
        statusCode: 401,
        timestamp: new Date().toISOString(),
        traceId: req.headers['x-trace-id'] as string || 'unknown',
      });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not configured');
    }

    const decoded = jwt.verify(token, jwtSecret) as JWTPayload;
    
    // Verify user still exists and get fresh user data
    const user = await db.findUserById(decoded.userId);
    if (!user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'User not found',
        statusCode: 401,
        timestamp: new Date().toISOString(),
        traceId: req.headers['x-trace-id'] as string || 'unknown',
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid token',
        statusCode: 401,
        timestamp: new Date().toISOString(),
        traceId: req.headers['x-trace-id'] as string || 'unknown',
      });
      return;
    }

    console.error('Authentication error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authentication failed',
      statusCode: 500,
      timestamp: new Date().toISOString(),
      traceId: req.headers['x-trace-id'] as string || 'unknown',
    });
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
        statusCode: 401,
        timestamp: new Date().toISOString(),
        traceId: req.headers['x-trace-id'] as string || 'unknown',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: 'Forbidden',
        message: 'Insufficient permissions',
        statusCode: 403,
        timestamp: new Date().toISOString(),
        traceId: req.headers['x-trace-id'] as string || 'unknown',
      });
      return;
    }

    next();
  };
};

export const requireContributorOrAdmin = requireRole(['CONTRIBUTOR', 'ADMIN']);
export const requireAdmin = requireRole(['ADMIN']);
