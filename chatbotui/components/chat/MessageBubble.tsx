'use client';

import { cn } from '@/lib/utils';
import { Message } from '@/lib/api';
import { Bot, User } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface MessageBubbleProps {
  message: Message;
  isLast?: boolean;
}

function parseContent(content: string) {
  // Simple markdown-like parsing for code blocks and inline code
  const parts: React.ReactNode[] = [];
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={lastIndex} className="whitespace-pre-wrap">
          {content.slice(lastIndex, match.index)}
        </span>,
      );
    }
    parts.push(
      <pre
        key={match.index}
        className="bg-black/20 rounded-lg p-3 my-2 overflow-x-auto text-sm font-mono text-left"
      >
        <code>{match[2].trim()}</code>
      </pre>,
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push(
      <span key={lastIndex} className="whitespace-pre-wrap">
        {content.slice(lastIndex)}
      </span>,
    );
  }

  return parts.length > 0 ? parts : [<span key={0} className="whitespace-pre-wrap">{content}</span>];
}

export function MessageBubble({ message, isLast }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={cn(
        'flex gap-3 animate-fade-in',
        isUser ? 'flex-row-reverse' : 'flex-row',
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center text-white shadow-sm',
          isUser
            ? 'bg-gradient-to-br from-orange-400 to-orange-600'
            : 'bg-gradient-to-br from-green-400 to-green-600',
        )}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          'max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm',
          isUser
            ? 'bg-orange-500 text-white rounded-tr-sm'
            : 'bg-card border text-foreground rounded-tl-sm',
        )}
      >
        <div className="chat-message-content leading-relaxed">
          {parseContent(message.content)}
        </div>
        {message.timestamp && (
          <p
            className={cn(
              'text-[10px] mt-1 text-right',
              isUser ? 'text-orange-100' : 'text-muted-foreground',
            )}
          >
            {formatDate(message.timestamp)}
          </p>
        )}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white shadow-sm">
        <Bot className="h-4 w-4" />
      </div>
      <div className="bg-card border rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1 items-center h-4">
          {[0, 0.2, 0.4].map((delay, i) => (
            <span
              key={i}
              className="h-2 w-2 rounded-full bg-green-400 animate-pulse-dot"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
