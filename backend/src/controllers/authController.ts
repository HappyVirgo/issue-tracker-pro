import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '@/services/database';
import { createUserSchema, loginSchema } from '@/utils/validation';
import { AppError } from '@/middleware/errorHandler';

export class AuthController {
  // Demo login - in production, this would integrate with a real auth provider
  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedData = loginSchema.parse(req.body);
      
      // For demo purposes, we'll create a user if they don't exist
      // In production, this would verify against a real auth provider
      let user = await db.findUserByEmail(validatedData.email);
      
      if (!user) {
        // Create a demo user with contributor role
        user = await db.createUser({
          email: validatedData.email,
          name: validatedData.email.split('@')[0],
          role: 'CONTRIBUTOR',
        });
      }

      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        throw new AppError('JWT_SECRET is not configured', 500);
      }

      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email,
          role: user.role,
        },
        jwtSecret,
        { expiresIn: '24h' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get current user profile
  getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as any).user;
      if (!user) {
        throw new AppError('Authentication required', 401);
      }

      res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      });
    } catch (error) {
      next(error);
    }
  };

  // Create admin user (for demo purposes)
  createAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedData = createUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await db.findUserByEmail(validatedData.email);
      if (existingUser) {
        throw new AppError('User already exists', 400);
      }

      const user = await db.createUser({
        ...validatedData,
        role: 'ADMIN',
      });

      res.status(201).json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all users (admin only)
  getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as any).user;
      if (!user || user.role !== 'ADMIN') {
        throw new AppError('Admin access required', 403);
      }

      const users = await db.getAllUsers();
      res.json(users);
    } catch (error) {
      next(error);
    }
  };
}
