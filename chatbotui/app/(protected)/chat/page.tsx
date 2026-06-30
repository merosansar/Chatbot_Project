import type { Metadata } from 'next';
import { ChatWindow } from '@/components/chat/ChatWindow';

export const metadata: Metadata = {
  title: 'Chat',
  description: 'Chat with your AI assistant',
};

export default function ChatPage() {
  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col">
      <ChatWindow />
    </div>
  );
}
