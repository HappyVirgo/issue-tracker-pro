import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

export const traceIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const traceId = req.headers['x-trace-id'] as string || uuidv4();
  req.headers['x-trace-id'] = traceId;
  res.setHeader('x-trace-id', traceId);
  next();
};
