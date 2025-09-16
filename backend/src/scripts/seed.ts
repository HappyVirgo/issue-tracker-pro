import { PrismaClient, UserRole, IssueStatus, IssuePriority } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

const sampleUsers = [
  {
    email: 'admin@example.com',
    name: 'Admin User',
    role: UserRole.ADMIN,
  },
  {
    email: 'contributor@example.com',
    name: 'Contributor User',
    role: UserRole.CONTRIBUTOR,
  },
  {
    email: 'viewer@example.com',
    name: 'Viewer User',
    role: UserRole.VIEWER,
  },
  {
    email: 'john.doe@example.com',
    name: 'John Doe',
    role: UserRole.CONTRIBUTOR,
  },
  {
    email: 'jane.smith@example.com',
    name: 'Jane Smith',
    role: UserRole.CONTRIBUTOR,
  },
];

const sampleIssues = [
  {
    title: 'Fix login button styling',
    description: 'The login button on the homepage has incorrect padding and needs to be aligned with the design system.',
    status: IssueStatus.OPEN,
    priority: IssuePriority.HIGH,
    labels: ['bug', 'frontend', 'ui'],
  },
  {
    title: 'Add user profile picture upload',
    description: 'Users should be able to upload and change their profile pictures. Need to implement file upload with validation.',
    status: IssueStatus.IN_PROGRESS,
    priority: IssuePriority.MEDIUM,
    labels: ['feature', 'backend', 'file-upload'],
  },
  {
    title: 'Optimize database queries',
    description: 'Some queries are running slowly. Need to add proper indexes and optimize the query patterns.',
    status: IssueStatus.OPEN,
    priority: IssuePriority.MEDIUM,
    labels: ['performance', 'database', 'optimization'],
  },
  {
    title: 'Update documentation',
    description: 'API documentation is outdated and needs to be updated with the latest endpoints and examples.',
    status: IssueStatus.OPEN,
    priority: IssuePriority.LOW,
    labels: ['documentation', 'maintenance'],
  },
  {
    title: 'Implement dark mode',
    description: 'Add dark mode support to the application with proper theme switching and persistence.',
    status: IssueStatus.IN_PROGRESS,
    priority: IssuePriority.MEDIUM,
    labels: ['feature', 'frontend', 'ui', 'accessibility'],
  },
  {
    title: 'Fix memory leak in WebSocket connection',
    description: 'WebSocket connections are not being properly cleaned up, causing memory leaks over time.',
    status: IssueStatus.CLOSED,
    priority: IssuePriority.HIGH,
    labels: ['bug', 'websocket', 'memory'],
  },
  {
    title: 'Add email notifications',
    description: 'Users should receive email notifications when issues are assigned to them or when status changes.',
    status: IssueStatus.OPEN,
    priority: IssuePriority.MEDIUM,
    labels: ['feature', 'notifications', 'email'],
  },
  {
    title: 'Improve error handling',
    description: 'Better error messages and handling throughout the application to improve user experience.',
    status: IssueStatus.OPEN,
    priority: IssuePriority.LOW,
    labels: ['improvement', 'error-handling', 'ux'],
  },
];

async function seed() {
  try {
    console.log('🌱 Starting database seed...');

    // Clear existing data
    await prisma.issue.deleteMany();
    await prisma.user.deleteMany();
    console.log('🗑️  Cleared existing data');

    // Create users
    const users = [];
    for (const userData of sampleUsers) {
      const user = await prisma.user.create({
        data: userData,
      });
      users.push(user);
      console.log(`👤 Created user: ${user.email} (${user.role})`);
    }

    // Create issues
    for (let i = 0; i < sampleIssues.length; i++) {
      const issueData = sampleIssues[i];
      const createdBy = users[Math.floor(Math.random() * users.length)];
      const assignee = Math.random() > 0.3 ? users[Math.floor(Math.random() * users.length)] : null;

      const issue = await prisma.issue.create({
        data: {
          ...issueData,
          createdById: createdBy.id,
          updatedById: createdBy.id,
          assigneeId: assignee?.id,
        },
      });

      console.log(`📝 Created issue: ${issue.title} (${issue.status})`);
    }

    console.log('✅ Database seed completed successfully!');
    console.log('\n📋 Demo accounts:');
    console.log('Admin: admin@example.com');
    console.log('Contributor: contributor@example.com');
    console.log('Viewer: viewer@example.com');
    console.log('\n🔑 Use any password for demo login');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seed()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
