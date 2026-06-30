'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/store/chat.store';
import { chatApi, Conversation } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { truncate, formatDate } from '@/lib/utils';
import {
  MessageSquarePlus,
  Trash2,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const {
    conversations,
    activeConversationId,
    isLoadingMessages,
    setConversations,
    setActiveConversation,
    setMessages,
    setLoadingMessages,
    addConversation,
    removeConversation,
  } = useChatStore();
  const { toast } = useToast();
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchConversations = async () => {
    try {
      const { data } = await chatApi.getConversations();
      setConversations(data);
    } catch {
      toast({ title: 'Error', description: 'Could not load conversations', variant: 'destructive' });
    }
  };

  const handleNewChat = async () => {
    try {
      const { data } = await chatApi.createConversation({ title: 'New Conversation' });
      addConversation(data);
      setActiveConversation(data._id);
      onClose?.();
    } catch {
      toast({ title: 'Error', description: 'Could not create conversation', variant: 'destructive' });
    }
  };

  const handleSelectConversation = async (conv: Conversation) => {
    if (conv._id === activeConversationId) { onClose?.(); return; }
    setActiveConversation(conv._id);
    setLoadingMessages(true);
    try {
      const { data } = await chatApi.getConversation(conv._id);
      setMessages(data.messages);
    } catch {
      toast({ title: 'Error', description: 'Could not load messages', variant: 'destructive' });
    } finally {
      setLoadingMessages(false);
    }
    onClose?.();
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await chatApi.deleteConversation(id);
      removeConversation(id);
      toast({ title: 'Deleted', description: 'Conversation removed' });
    } catch {
      toast({ title: 'Error', description: 'Could not delete conversation', variant: 'destructive' });
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed top-14 left-0 z-30 h-[calc(100vh-3.5rem)] w-64 bg-card border-r flex flex-col transition-transform duration-200',
          'lg:relative lg:top-0 lg:translate-x-0 lg:flex lg:h-full',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* New Chat */}
        <div className="p-3">
          <Button
            onClick={handleNewChat}
            className="w-full gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Chat
          </Button>
        </div>

        <Separator />

        {/* Conversations list */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-2 py-2">
            Recent Chats
          </p>

          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <MessageSquare className="h-8 w-8 text-muted-foreground mb-2 opacity-40" />
              <p className="text-xs text-muted-foreground">No conversations yet</p>
              <p className="text-xs text-muted-foreground opacity-60">Start a new chat above</p>
            </div>
          ) : (
            <ul className="space-y-0.5">
              {conversations.map((conv) => (
                <li key={conv._id}>
                  <button
                    onClick={() => handleSelectConversation(conv)}
                    className={cn(
                      'w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left group transition-colors',
                      activeConversationId === conv._id
                        ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300'
                        : 'hover:bg-muted text-foreground',
                    )}
                  >
                    <MessageSquare
                      className={cn(
                        'h-4 w-4 flex-shrink-0',
                        activeConversationId === conv._id
                          ? 'text-orange-500'
                          : 'text-muted-foreground',
                      )}
                    />
                    <span className="flex-1 text-sm truncate">
                      {truncate(conv.title, 28)}
                    </span>
                    <button
                      onClick={(e) => handleDelete(e, conv._id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-500 transition-all"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer hint */}
        <div className="p-3 border-t">
          <p className="text-xs text-muted-foreground text-center">
            Powered by Gemini AI ✦
          </p>
        </div>
      </aside>
    </>
  );
}
