'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { LogOut, User, MessageSquare, Bot } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // continue regardless
    } finally {
      logout();
      router.push('/login');
      toast({ title: 'Signed out', description: 'See you next time!' });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/chat" className="flex items-center gap-2 font-bold text-lg">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-green-500 flex items-center justify-center">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <span className="hidden sm:block">
            <span className="text-orange-500">Chat</span>
            <span className="text-green-500">Bot</span>
            <span className="text-foreground"> AI</span>
          </span>
        </Link>

        {/* Nav */}
        {user && (
          <div className="flex items-center gap-2">
            <Link
              href="/chat"
              className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-muted"
            >
              <MessageSquare className="h-4 w-4" />
              Chat
            </Link>

            {/* User badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted">
              <div className="h-6 w-6 rounded-full bg-gradient-to-br from-orange-400 to-green-400 flex items-center justify-center flex-shrink-0">
                <User className="h-3 w-3 text-white" />
              </div>
              <span className="hidden sm:block text-sm font-medium truncate max-w-[120px]">
                {user.firstName} {user.lastName}
              </span>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:block ml-1.5">Sign out</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
