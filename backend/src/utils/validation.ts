import { z } from 'zod';
import { IssueStatus, IssuePriority, UserRole } from '@prisma/client';

export const createIssueSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title must be less than 255 characters'),
  description: z.string().max(5000, 'Description must be less than 5000 characters').optional(),
  priority: z.nativeEnum(IssuePriority).optional(),
  labels: z.array(z.string().max(50, 'Label must be less than 50 characters')).max(10, 'Maximum 10 labels allowed').optional(),
  assigneeId: z.string().cuid().optional(),
});

export const updateIssueSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title must be less than 255 characters').optional(),
  description: z.string().max(5000, 'Description must be less than 5000 characters').optional(),
  status: z.nativeEnum(IssueStatus).optional(),
  priority: z.nativeEnum(IssuePriority).optional(),
  labels: z.array(z.string().max(50, 'Label must be less than 50 characters')).max(10, 'Maximum 10 labels allowed').optional(),
  assigneeId: z.string().cuid().optional(),
});

export const issueFiltersSchema = z.object({
  search: z.string().optional(),
  status: z.nativeEnum(IssueStatus).optional(),
  priority: z.nativeEnum(IssuePriority).optional(),
  labels: z.array(z.string()).optional(),
  assigneeId: z.string().cuid().optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'title', 'priority']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(1, 'Name is required').max(255, 'Name must be less than 255 characters').optional(),
  role: z.nativeEnum(UserRole).optional(),
});

export const updateUserSchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  name: z.string().min(1, 'Name is required').max(255, 'Name must be less than 255 characters').optional(),
  role: z.nativeEnum(UserRole).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type CreateIssueInput = z.infer<typeof createIssueSchema>;
export type UpdateIssueInput = z.infer<typeof updateIssueSchema>;
export type IssueFiltersInput = z.infer<typeof issueFiltersSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
