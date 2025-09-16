'use client';

import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { CreateIssueDialog } from '@/components/create-issue-dialog';

export function CreateIssueButton() {
  const [isOpen, setIsOpen] = useState(false);
  const { hasAnyRole } = useAuthStore();

  // Only show create button for contributors and admins
  if (!hasAnyRole(['CONTRIBUTOR', 'ADMIN'])) {
    return null;
  }

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <Plus className="h-4 w-4 mr-2" />
        Create Issue
      </Button>
      
      <CreateIssueDialog 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
      />
    </>
  );
}
