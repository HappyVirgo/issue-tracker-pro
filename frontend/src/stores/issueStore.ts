import { create } from 'zustand';
import { Issue, IssueFilters, PaginatedResponse, CreateIssueRequest, UpdateIssueRequest, User } from '@/types';
import { apiService } from '@/services/api';

interface IssueState {
  issues: Issue[];
  currentIssue: Issue | null;
  users: User[];
  filters: IssueFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  } | null;
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  error: string | null;
}

interface IssueActions {
  // Data fetching
  fetchIssues: (filters?: IssueFilters) => Promise<void>;
  fetchIssue: (id: string) => Promise<void>;
  fetchUsers: () => Promise<void>;
  
  // CRUD operations
  createIssue: (data: CreateIssueRequest) => Promise<Issue>;
  updateIssue: (id: string, data: UpdateIssueRequest) => Promise<Issue>;
  deleteIssue: (id: string) => Promise<void>;
  
  // State management
  setFilters: (filters: IssueFilters) => void;
  setCurrentIssue: (issue: Issue | null) => void;
  clearError: () => void;
  
  // Optimistic updates
  optimisticCreateIssue: (data: CreateIssueRequest) => Issue;
  optimisticUpdateIssue: (id: string, data: UpdateIssueRequest) => void;
  optimisticDeleteIssue: (id: string) => void;
  rollbackOptimisticUpdate: (originalIssue: Issue) => void;
  
  // Real-time updates
  handleIssueCreated: (issue: Issue) => void;
  handleIssueUpdated: (issue: Issue) => void;
  handleIssueDeleted: (issueId: string) => void;
}

type IssueStore = IssueState & IssueActions;

export const useIssueStore = create<IssueStore>((set, get) => ({
  // State
  issues: [],
  currentIssue: null,
  users: [],
  filters: {
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  },
  pagination: null,
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  error: null,

  // Actions
  fetchIssues: async (filters?: IssueFilters) => {
    set({ isLoading: true, error: null });
    
    try {
      const currentFilters = { ...get().filters, ...filters };
      const response: PaginatedResponse<Issue> = await apiService.getIssues(currentFilters);
      
      set({
        issues: response.data,
        pagination: response.pagination,
        filters: currentFilters,
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch issues';
      set({
        issues: [],
        pagination: null,
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  },

  fetchIssue: async (id: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const issue = await apiService.getIssue(id);
      set({
        currentIssue: issue,
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch issue';
      set({
        currentIssue: null,
        isLoading: false,
        error: errorMessage,
      });
      throw error;
    }
  },

  fetchUsers: async () => {
    try {
      const users = await apiService.getUsers();
      set({ users });
    } catch (error: any) {
      console.error('Failed to fetch users:', error);
    }
  },

  createIssue: async (data: CreateIssueRequest) => {
    set({ isCreating: true, error: null });
    
    try {
      const issue = await apiService.createIssue(data);
      
      // Add to issues list
      set((state) => ({
        issues: [issue, ...state.issues],
        isCreating: false,
      }));
      
      return issue;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to create issue';
      set({
        isCreating: false,
        error: errorMessage,
      });
      throw error;
    }
  },

  updateIssue: async (id: string, data: UpdateIssueRequest) => {
    set({ isUpdating: true, error: null });
    
    try {
      const issue = await apiService.updateIssue(id, data);
      
      // Update in issues list and current issue
      set((state) => ({
        issues: state.issues.map(i => i.id === id ? issue : i),
        currentIssue: state.currentIssue?.id === id ? issue : state.currentIssue,
        isUpdating: false,
      }));
      
      return issue;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update issue';
      set({
        isUpdating: false,
        error: errorMessage,
      });
      throw error;
    }
  },

  deleteIssue: async (id: string) => {
    try {
      await apiService.deleteIssue(id);
      
      // Remove from issues list and clear current issue if it's the deleted one
      set((state) => ({
        issues: state.issues.filter(i => i.id !== id),
        currentIssue: state.currentIssue?.id === id ? null : state.currentIssue,
      }));
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete issue';
      set({ error: errorMessage });
      throw error;
    }
  },

  setFilters: (filters: IssueFilters) => {
    set({ filters: { ...get().filters, ...filters } });
  },

  setCurrentIssue: (issue: Issue | null) => {
    set({ currentIssue: issue });
  },

  clearError: () => {
    set({ error: null });
  },

  // Optimistic updates
  optimisticCreateIssue: (data: CreateIssueRequest) => {
    const tempId = `temp-${Date.now()}`;
    const tempIssue: Issue = {
      id: tempId,
      title: data.title,
      description: data.description,
      status: 'OPEN' as any,
      priority: data.priority || 'MEDIUM' as any,
      labels: data.labels || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: { id: '', name: '', email: '' }, // Will be filled by server
      updatedBy: { id: '', name: '', email: '' },
      assignee: data.assigneeId ? { id: data.assigneeId, name: '', email: '' } : undefined,
    };

    set((state) => ({
      issues: [tempIssue, ...state.issues],
    }));

    return tempIssue;
  },

  optimisticUpdateIssue: (id: string, data: UpdateIssueRequest) => {
    set((state) => ({
      issues: state.issues.map(issue =>
        issue.id === id
          ? { ...issue, ...data, updatedAt: new Date().toISOString() }
          : issue
      ),
      currentIssue: state.currentIssue?.id === id
        ? { ...state.currentIssue, ...data, updatedAt: new Date().toISOString() }
        : state.currentIssue,
    }));
  },

  optimisticDeleteIssue: (id: string) => {
    set((state) => ({
      issues: state.issues.filter(issue => issue.id !== id),
      currentIssue: state.currentIssue?.id === id ? null : state.currentIssue,
    }));
  },

  rollbackOptimisticUpdate: (originalIssue: Issue) => {
    set((state) => ({
      issues: state.issues.map(issue =>
        issue.id === originalIssue.id ? originalIssue : issue
      ),
      currentIssue: state.currentIssue?.id === originalIssue.id
        ? originalIssue
        : state.currentIssue,
    }));
  },

  // Real-time updates
  handleIssueCreated: (issue: Issue) => {
    set((state) => ({
      issues: [issue, ...state.issues.filter(i => i.id !== issue.id)],
    }));
  },

  handleIssueUpdated: (issue: Issue) => {
    set((state) => ({
      issues: state.issues.map(i => i.id === issue.id ? issue : i),
      currentIssue: state.currentIssue?.id === issue.id ? issue : state.currentIssue,
    }));
  },

  handleIssueDeleted: (issueId: string) => {
    set((state) => ({
      issues: state.issues.filter(i => i.id !== issueId),
      currentIssue: state.currentIssue?.id === issueId ? null : state.currentIssue,
    }));
  },
}));
