import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest, IssueFilters } from '@/types';
import { db } from '@/services/database';
import { createIssueSchema, updateIssueSchema, issueFiltersSchema } from '@/utils/validation';
import { AppError } from '@/middleware/errorHandler';
import { WebSocketService } from '@/services/websocket';

export class IssueController {
  private wsService: WebSocketService;

  constructor(wsService: WebSocketService) {
    this.wsService = wsService;
  }

  getIssues = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedFilters = issueFiltersSchema.parse(req.query);
      const result = await db.getIssues(validatedFilters);
      
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  getIssueById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const issue = await db.getIssueById(id);

      if (!issue) {
        throw new AppError('Issue not found', 404);
      }

      res.json(issue);
    } catch (error) {
      next(error);
    }
  };

  createIssue = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const validatedData = createIssueSchema.parse(req.body);
      
      // Check if assignee exists if provided
      if (validatedData.assigneeId) {
        const assignee = await db.findUserById(validatedData.assigneeId);
        if (!assignee) {
          throw new AppError('Assignee not found', 400);
        }
      }

      const issue = await db.createIssue({
        ...validatedData,
        createdById: req.user.id,
      });

      // Broadcast to WebSocket clients
      this.wsService.broadcast({
        type: 'issue_created',
        data: issue,
        userId: req.user.id,
      });

      res.status(201).json(issue);
    } catch (error) {
      next(error);
    }
  };

  updateIssue = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;
      const validatedData = updateIssueSchema.parse(req.body);

      // Check if issue exists
      const existingIssue = await db.getIssueById(id);
      if (!existingIssue) {
        throw new AppError('Issue not found', 404);
      }

      // Check permissions
      const canUpdate = this.canUpdateIssue(req.user, existingIssue);
      if (!canUpdate) {
        throw new AppError('Insufficient permissions to update this issue', 403);
      }

      // Check if assignee exists if provided
      if (validatedData.assigneeId) {
        const assignee = await db.findUserById(validatedData.assigneeId);
        if (!assignee) {
          throw new AppError('Assignee not found', 400);
        }
      }

      const issue = await db.updateIssue(id, {
        ...validatedData,
        updatedById: req.user.id,
      });

      // Broadcast to WebSocket clients
      this.wsService.broadcast({
        type: 'issue_updated',
        data: issue,
        userId: req.user.id,
      });

      res.json(issue);
    } catch (error) {
      next(error);
    }
  };

  deleteIssue = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;

      // Check if issue exists
      const existingIssue = await db.getIssueById(id);
      if (!existingIssue) {
        throw new AppError('Issue not found', 404);
      }

      // Check permissions (only admin can delete)
      if (req.user.role !== 'ADMIN') {
        throw new AppError('Only administrators can delete issues', 403);
      }

      await db.deleteIssue(id);

      // Broadcast to WebSocket clients
      this.wsService.broadcast({
        type: 'issue_deleted',
        data: existingIssue,
        userId: req.user.id,
      });

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private canUpdateIssue(user: any, issue: any): boolean {
    // Admin can update any issue
    if (user.role === 'ADMIN') {
      return true;
    }

    // Contributor can update their own issues or assigned issues
    if (user.role === 'CONTRIBUTOR') {
      return issue.createdById === user.id || issue.assigneeId === user.id;
    }

    // Viewer cannot update issues
    return false;
  }
}
