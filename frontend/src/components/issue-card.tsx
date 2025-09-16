'use client';

import { Issue } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn, formatDate, getStatusColor, getPriorityColor } from '@/lib/utils';
import { Edit, Eye, User } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

interface IssueCardProps {
  issue: Issue;
}

export function IssueCard({ issue }: IssueCardProps) {
  const { user } = useAuthStore();

  const canEdit = user?.role === 'ADMIN' || 
    (user?.role === 'CONTRIBUTOR' && 
     (issue.createdBy.id === user.id || issue.assignee?.id === user.id));

  return (
    <div className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-foreground">
              {issue.title}
            </h3>
            <Badge className={cn('text-xs', getStatusColor(issue.status))}>
              {issue.status.replace('_', ' ')}
            </Badge>
            <Badge className={cn('text-xs', getPriorityColor(issue.priority))}>
              {issue.priority}
            </Badge>
          </div>
          
          {issue.description && (
            <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
              {issue.description}
            </p>
          )}
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>Created {formatDate(issue.createdAt)}</span>
            {issue.assignee && (
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                <span>{issue.assignee.name || issue.assignee.email}</span>
              </div>
            )}
          </div>
          
          {issue.labels.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {issue.labels.map((label) => (
                <Badge key={label} variant="secondary" className="text-xs">
                  {label}
                </Badge>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2 ml-4">
          <Button variant="ghost" size="sm">
            <Eye className="h-4 w-4" />
          </Button>
          {canEdit && (
            <Button variant="ghost" size="sm">
              <Edit className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
