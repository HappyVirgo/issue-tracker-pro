import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  Issue, 
  CreateIssueRequest, 
  UpdateIssueRequest, 
  IssueFilters, 
  PaginatedResponse, 
  AuthResponse, 
  LoginRequest, 
  User,
  ErrorResponse 
} from '@/types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.clearToken();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  private setToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('auth_token', token);
  }

  private clearToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('auth_token');
  }

  // Auth methods
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.api.post('/api/auth/login', credentials);
    this.setToken(response.data.token);
    return response.data;
  }

  async getProfile(): Promise<User> {
    const response: AxiosResponse<User> = await this.api.get('/api/auth/profile');
    return response.data;
  }

  async logout(): Promise<void> {
    this.clearToken();
  }

  // Issue methods
  async getIssues(filters: IssueFilters = {}): Promise<PaginatedResponse<Issue>> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(item => params.append(key, item));
        } else {
          params.append(key, String(value));
        }
      }
    });

    const response: AxiosResponse<PaginatedResponse<Issue>> = await this.api.get(
      `/api/issues?${params.toString()}`
    );
    return response.data;
  }

  async getIssue(id: string): Promise<Issue> {
    const response: AxiosResponse<Issue> = await this.api.get(`/api/issues/${id}`);
    return response.data;
  }

  async createIssue(data: CreateIssueRequest): Promise<Issue> {
    const response: AxiosResponse<Issue> = await this.api.post('/api/issues', data);
    return response.data;
  }

  async updateIssue(id: string, data: UpdateIssueRequest): Promise<Issue> {
    const response: AxiosResponse<Issue> = await this.api.patch(`/api/issues/${id}`, data);
    return response.data;
  }

  async deleteIssue(id: string): Promise<void> {
    await this.api.delete(`/api/issues/${id}`);
  }

  // User methods
  async getUsers(): Promise<User[]> {
    const response: AxiosResponse<User[]> = await this.api.get('/api/auth/users');
    return response.data;
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}

export const apiService = new ApiService();
