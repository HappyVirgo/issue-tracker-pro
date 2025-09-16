export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  createdAt: string;
}

export interface Issue {
  id: string;
  title: string;
  description?: string;
  status: IssueStatus;
  priority: IssuePriority;
  labels: string[];
  createdAt: string;
  updatedAt: string;
  createdBy: {
    id: string;
    name?: string;
    email: string;
  };
  updatedBy: {
    id: string;
    name?: string;
    email: string;
  };
  assignee?: {
    id: string;
    name?: string;
    email: string;
  };
}

export interface CreateIssueRequest {
  title: string;
  description?: string;
  priority?: IssuePriority;
  labels?: string[];
  assigneeId?: string;
}

export interface UpdateIssueRequest {
  title?: string;
  description?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  labels?: string[];
  assigneeId?: string;
}

export interface IssueFilters {
  search?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  labels?: string[];
  assigneeId?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'title' | 'priority';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface WebSocketMessage {
  type: 'issue_created' | 'issue_updated' | 'issue_deleted' | 'connected';
  data?: Issue;
  userId?: string;
  message?: string;
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  timestamp: string;
  traceId: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}

export enum UserRole {
  VIEWER = 'VIEWER',
  CONTRIBUTOR = 'CONTRIBUTOR',
  ADMIN = 'ADMIN',
}

export enum IssueStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  CLOSED = 'CLOSED',
}

export enum IssuePriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

// UI State types
export interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  timestamp: number;
}

// Form types
export interface IssueFormData {
  title: string;
  description: string;
  priority: IssuePriority;
  labels: string[];
  assigneeId: string;
}

export interface FilterFormData {
  search: string;
  status: IssueStatus | '';
  priority: IssuePriority | '';
  labels: string[];
  assigneeId: string;
  sortBy: 'createdAt' | 'updatedAt' | 'title' | 'priority';
  sortOrder: 'asc' | 'desc';
}
