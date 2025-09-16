import { PrismaClient } from '@prisma/client';
import { IssueFilters, PaginatedResponse, Issue, User } from '@/types';

class DatabaseService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
    });
  }

  async connect(): Promise<void> {
    await this.prisma.$connect();
  }

  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }

  // User operations
  async findUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findUserById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async createUser(data: { email: string; name?: string; role?: string }): Promise<User> {
    return this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        role: data.role as any,
      },
    });
  }

  async updateUser(id: string, data: { email?: string; name?: string; role?: string }): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async getAllUsers(): Promise<User[]> {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  // Issue operations
  async getIssues(filters: IssueFilters): Promise<PaginatedResponse<Issue>> {
    const {
      search,
      status,
      priority,
      labels,
      assigneeId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
    } = filters;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (labels && labels.length > 0) {
      where.labels = {
        hasSome: labels,
      };
    }

    if (assigneeId) {
      where.assigneeId = assigneeId;
    }

    // Build orderBy clause
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    const [issues, total] = await Promise.all([
      this.prisma.issue.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          updatedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      this.prisma.issue.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: issues,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async getIssueById(id: string): Promise<Issue | null> {
    return this.prisma.issue.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        updatedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async createIssue(data: {
    title: string;
    description?: string;
    priority?: string;
    labels?: string[];
    assigneeId?: string;
    createdById: string;
  }): Promise<Issue> {
    return this.prisma.issue.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority as any,
        labels: data.labels || [],
        assigneeId: data.assigneeId,
        createdById: data.createdById,
        updatedById: data.createdById,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        updatedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async updateIssue(
    id: string,
    data: {
      title?: string;
      description?: string;
      status?: string;
      priority?: string;
      labels?: string[];
      assigneeId?: string;
      updatedById: string;
    }
  ): Promise<Issue> {
    return this.prisma.issue.update({
      where: { id },
      data: {
        ...data,
        updatedById: data.updatedById,
        updatedAt: new Date(),
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        updatedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async deleteIssue(id: string): Promise<void> {
    await this.prisma.issue.delete({
      where: { id },
    });
  }
}

export const db = new DatabaseService();
