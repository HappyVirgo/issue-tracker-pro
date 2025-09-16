import { redirect } from 'next/navigation';
import { Dashboard } from '@/components/dashboard';

export default function HomePage() {
  // For now, redirect to dashboard
  // In a real app, you might want to check authentication here
  redirect('/dashboard');
}
