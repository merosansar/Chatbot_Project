'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/store/chat.store';
import { chatApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { MessageBubble, TypingIndicator } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Bot, Sparkles } from 'lucide-react';

const STARTER_PROMPTS = [
  '✨ Explain quantum computing in simple terms',
  '🔧 Help me debug my code',
  '📝 Write a professional email',
  '🌍 Tell me a fun fact about space',
];

export function ChatWindow() {
  const {
    messages,
    isSending,
    isLoadingMessages,
    activeConversationId,
    setSending,
    addMessage,
    setActiveConversation,
    updateConversationTitle,
    addConversation,
  } = useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSend = async (message: string) => {
    if (isSending) return;

    // Optimistically add user message
    addMessage({ role: 'user', content: message, timestamp: new Date().toISOString() });
    setSending(true);

    try {
      const { data } = await chatApi.sendMessage({
        message,
        conversationId: activeConversationId || undefined,
      });

      // If this was a new conversation, register it
      if (!activeConversationId) {
        setActiveConversation(String(data.conversationId));
        addConversation({
          _id: String(data.conversationId),
          title: data.title,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } else {
        updateConversationTitle(activeConversationId, data.title);
      }

      addMessage({
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to send message';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
      // Remove optimistic message
    } finally {
      setSending(false);
    }
  };

  // Empty state — no active conversation
  if (!activeConversationId && messages.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-6">
          <div className="relative">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-orange-400 to-green-500 flex items-center justify-center shadow-xl">
              <Bot className="h-10 w-10 text-white" />
            </div>
            <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-orange-400 animate-pulse" />
          </div>

          <div className="space-y-2 max-w-sm">
            <h2 className="text-2xl font-bold text-foreground">ChatBot AI</h2>
            <p className="text-muted-foreground text-sm">
              Your intelligent assistant powered by Gemini. Ask me anything!
            </p>
          </div>

          {/* Starter prompts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSend(prompt.replace(/^[^\w]+/, '').trim())}
                className="text-left p-3 rounded-xl border bg-card hover:bg-muted hover:border-orange-300 transition-all text-sm text-muted-foreground hover:text-foreground"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <ChatInput onSend={handleSend} isSending={isSending} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {isLoadingMessages ? (
          <div className="flex items-center justify-center h-full">
            <LoadingSpinner size="lg" label="Loading messages…" />
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
            {messages.map((msg, i) => (
              <MessageBubble
                key={`${msg.role}-${i}`}
                message={msg}
                isLast={i === messages.length - 1}
              />
            ))}
            {isSending && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <ChatInput onSend={handleSend} isSending={isSending} disabled={isLoadingMessages} />
    </div>
  );
}
