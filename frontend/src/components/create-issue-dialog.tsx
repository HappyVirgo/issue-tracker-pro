'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useIssueStore } from '@/stores/issueStore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IssuePriority } from '@/types';
import { X, Plus, Tag } from 'lucide-react';

const createIssueSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title must be less than 255 characters'),
  description: z.string().max(5000, 'Description must be less than 5000 characters').optional(),
  priority: z.nativeEnum(IssuePriority).optional(),
  labels: z.array(z.string()).optional(),
});

type CreateIssueFormData = z.infer<typeof createIssueSchema>;

interface CreateIssueDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateIssueDialog({ isOpen, onClose }: CreateIssueDialogProps) {
  const [newLabel, setNewLabel] = useState('');
  const { createIssue, isCreating } = useIssueStore();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CreateIssueFormData>({
    resolver: zodResolver(createIssueSchema),
    defaultValues: {
      priority: IssuePriority.MEDIUM,
      labels: [],
    },
  });

  const labels = watch('labels') || [];

  const onSubmit = async (data: CreateIssueFormData) => {
    try {
      await createIssue(data);
      toast({
        title: 'Success',
        description: 'Issue created successfully',
      });
      reset();
      onClose();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create issue',
        variant: 'destructive',
      });
    }
  };

  const addLabel = () => {
    if (newLabel.trim() && !labels.includes(newLabel.trim())) {
      setValue('labels', [...labels, newLabel.trim()]);
      setNewLabel('');
    }
  };

  const removeLabel = (labelToRemove: string) => {
    setValue('labels', labels.filter(label => label !== labelToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addLabel();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background border border-border rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Create New Issue</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Title *</label>
            <Input
              {...register('title')}
              placeholder="Enter issue title"
              className={errors.title ? 'border-destructive' : ''}
            />
            {errors.title && (
              <p className="text-sm text-destructive mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Description</label>
            <textarea
              {...register('description')}
              placeholder="Enter issue description"
              rows={4}
              className="w-full p-3 border border-input rounded-md bg-background resize-none"
            />
            {errors.description && (
              <p className="text-sm text-destructive mt-1">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Priority</label>
            <select
              {...register('priority')}
              className="w-full p-3 border border-input rounded-md bg-background"
            >
              <option value={IssuePriority.LOW}>Low</option>
              <option value={IssuePriority.MEDIUM}>Medium</option>
              <option value={IssuePriority.HIGH}>High</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Labels</label>
            <div className="flex gap-2 mb-2">
              <Input
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add a label"
                className="flex-1"
              />
              <Button type="button" variant="outline" onClick={addLabel}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {labels.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {labels.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-sm"
                  >
                    <Tag className="h-3 w-3" />
                    {label}
                    <button
                      type="button"
                      onClick={() => removeLabel(label)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? 'Creating...' : 'Create Issue'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
