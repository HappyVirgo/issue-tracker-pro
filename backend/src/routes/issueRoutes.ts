import { Router } from 'express';
import { IssueController } from '@/controllers/issueController';
import { authenticateToken, requireContributorOrAdmin } from '@/middleware/auth';
import { generalRateLimit } from '@/middleware/rateLimit';
import { WebSocketService } from '@/services/websocket';

export const createIssueRoutes = (wsService: WebSocketService): Router => {
  const router = Router();
  const issueController = new IssueController(wsService);

  // Apply rate limiting to all routes
  router.use(generalRateLimit);

  // GET /api/issues - Get all issues with filtering and pagination
  router.get('/', authenticateToken, issueController.getIssues);

  // GET /api/issues/:id - Get issue by ID
  router.get('/:id', authenticateToken, issueController.getIssueById);

  // POST /api/issues - Create new issue (contributor+ only)
  router.post('/', authenticateToken, requireContributorOrAdmin, issueController.createIssue);

  // PATCH /api/issues/:id - Update issue (contributor+ only, with permission checks)
  router.patch('/:id', authenticateToken, requireContributorOrAdmin, issueController.updateIssue);

  // DELETE /api/issues/:id - Delete issue (admin only)
  router.delete('/:id', authenticateToken, requireContributorOrAdmin, issueController.deleteIssue);

  return router;
};
