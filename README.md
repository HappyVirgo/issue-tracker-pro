# Issue Tracker Pro

A collaborative Issue Tracker with real-time updates, role-based permissions, and shareable deep links. Built with modern web technologies for production use.

## 🚀 Features

- **Authentication & Authorization**: Role-based access control (Viewer, Contributor, Admin)
- **Real-time Updates**: WebSocket-powered live updates across all connected clients
- **Advanced Filtering**: Search, filter, and sort issues with URL-synced state
- **Optimistic UI**: Instant feedback with rollback on errors
- **Accessibility**: WCAG 2.1 AA compliant with keyboard navigation
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Production Ready**: Comprehensive testing, CI/CD, and monitoring

## 🏗️ Architecture

### Backend
- **Node.js** with Express.js
- **PostgreSQL** database with Prisma ORM
- **WebSocket** for real-time communication
- **JWT** authentication
- **Rate limiting** and security middleware
- **Comprehensive API** with validation

### Frontend
- **Next.js 14** with App Router
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Zustand** for state management
- **React Query** for server state
- **React Hook Form** with Zod validation

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 15+
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/HappyVirgo/issue-tracker-pro.git
   cd issue-tracker-pro
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd backend && npm install
   cd ../frontend && npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/issue_tracker"
   JWT_SECRET="your-super-secret-jwt-key-here"
   PORT=3001
   FRONTEND_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   cd backend
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

5. **Start the development servers**
   ```bash
   # From the root directory
   npm run dev
   ```

   This will start:
   - Backend API on http://localhost:3001
   - Frontend on http://localhost:3000

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
npm run test:coverage
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:coverage
```

### E2E Tests
```bash
cd frontend
npm run e2e
```

## 📚 API Documentation

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile

### Issues
- `GET /api/issues` - List issues with filtering and pagination
- `GET /api/issues/:id` - Get issue by ID
- `POST /api/issues` - Create new issue (Contributor+)
- `PATCH /api/issues/:id` - Update issue (Contributor+ with permissions)
- `DELETE /api/issues/:id` - Delete issue (Admin only)

### WebSocket
- `ws://localhost:3001/ws` - Real-time updates

## 🔐 User Roles

### Viewer
- Read and search issues
- View issue details

### Contributor
- All Viewer permissions
- Create new issues
- Update own issues or assigned issues

### Admin
- All Contributor permissions
- Update any issue
- Delete issues
- Manage users

## 🎯 Demo Accounts

The application comes with pre-seeded demo accounts:

- **Admin**: admin@example.com
- **Contributor**: contributor@example.com  
- **Viewer**: viewer@example.com

Use any password for demo login.

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Docker (Optional)
```bash
docker-compose up -d
```

### Environment Variables for Production
```env
NODE_ENV=production
DATABASE_URL="your-production-database-url"
JWT_SECRET="your-production-jwt-secret"
FRONTEND_URL="https://your-frontend-domain.com"
```

## 📊 Monitoring & Observability

- Request logging with correlation IDs
- Error tracking and reporting
- Performance monitoring
- Health check endpoints

## 🔧 Development

### Code Quality
- ESLint for code linting
- Prettier for code formatting
- TypeScript for type safety
- Husky for git hooks

### Git Workflow
1. Create feature branch from `develop`
2. Make changes with tests
3. Run `npm run lint` and `npm test`
4. Create pull request to `develop`
5. Merge to `main` for releases

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For support, email support@issuetrackerpro.com or create an issue in the repository.

## 🗺️ Roadmap

- [ ] Advanced reporting and analytics
- [ ] File attachments for issues
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Advanced search with Elasticsearch
- [ ] Integration with external tools (Slack, GitHub, etc.)
