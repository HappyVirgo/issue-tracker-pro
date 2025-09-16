'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useIssueStore } from '@/stores/issueStore';
import { wsService } from '@/services/websocket';
import { IssueList } from '@/components/issue-list';
import { IssueFilters } from '@/components/issue-filters';
import { CreateIssueButton } from '@/components/create-issue-button';
import { Header } from '@/components/header';
import { Sidebar } from '@/components/sidebar';
import { Button } from '@/components/ui/button';
import { LogOut, Menu } from 'lucide-react';
import { useState } from 'react';

export function Dashboard() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const { fetchIssues, fetchUsers, handleIssueCreated, handleIssueUpdated, handleIssueDeleted } = useIssueStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchIssues();
      fetchUsers();
    }
  }, [isAuthenticated, fetchIssues, fetchUsers]);

  // Set up WebSocket event handlers
  useEffect(() => {
    const unsubscribeCreated = wsService.on('issue_created', (message) => {
      if (message.data) {
        handleIssueCreated(message.data);
      }
    });

    const unsubscribeUpdated = wsService.on('issue_updated', (message) => {
      if (message.data) {
        handleIssueUpdated(message.data);
      }
    });

    const unsubscribeDeleted = wsService.on('issue_deleted', (message) => {
      if (message.data) {
        handleIssueDeleted(message.data.id);
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [handleIssueCreated, handleIssueUpdated, handleIssueDeleted]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please log in to continue</h1>
          <Button onClick={() => window.location.href = '/login'}>
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        user={user} 
        onLogout={handleLogout}
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
      />
      
      <div className="flex">
        <Sidebar 
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Issues</h1>
                <p className="text-muted-foreground">
                  Manage and track your project issues
                </p>
              </div>
              <CreateIssueButton />
            </div>
            
            <div className="space-y-6">
              <IssueFilters />
              <IssueList />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
