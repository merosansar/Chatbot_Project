'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { FullPageLoader } from '@/components/shared/LoadingSpinner';
import { Bot } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/chat');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) return <FullPageLoader message="Checking session…" />;
  if (isAuthenticated) return <FullPageLoader message="Redirecting…" />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-background to-green-50 dark:from-orange-950/20 dark:via-background dark:to-green-950/20 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center gap-2 p-4 sm:p-6">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-green-500 flex items-center justify-center">
          <Bot className="h-4 w-4 text-white" />
        </div>
        <span className="font-bold text-lg">
          <span className="text-orange-500">Chat</span>
          <span className="text-green-500">Bot</span>
          <span className="text-foreground"> AI</span>
        </span>
      </div>

      {/* Centered form */}
      <div className="flex-1 flex items-center justify-center px-4 pb-12">
        {children}
      </div>
    </div>
  );
}
