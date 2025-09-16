import { Router } from 'express';
import { AuthController } from '@/controllers/authController';
import { authenticateToken, requireAdmin } from '@/middleware/auth';
import { authRateLimit } from '@/middleware/rateLimit';

const router = Router();
const authController = new AuthController();

// Apply rate limiting to auth routes
router.use(authRateLimit);

// POST /api/auth/login - Demo login
router.post('/login', authController.login);

// GET /api/auth/profile - Get current user profile
router.get('/profile', authenticateToken, authController.getProfile);

// POST /api/auth/admin - Create admin user (demo only)
router.post('/admin', authController.createAdmin);

// GET /api/auth/users - Get all users (admin only)
router.get('/users', authenticateToken, requireAdmin, authController.getUsers);

export { router as authRoutes };
