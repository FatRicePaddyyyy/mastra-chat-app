'use client';

import { useChat } from '@ai-sdk/react';
import { Streamdown } from 'streamdown';
import useSWR from 'swr';
import { z } from 'zod';

const HistoryMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  createdAt: z.string().optional(),
});

const HistoryResponseSchema = z.object({
  messages: z.array(HistoryMessageSchema),
});

type HistoryMessage = z.infer<typeof HistoryMessageSchema>;
type HistoryResponse = z.infer<typeof HistoryResponseSchema>;

const fetcher = async (url: string): Promise<HistoryResponse> => {
  const res = await fetch(url);
  const data = await res.json();
  return HistoryResponseSchema.parse(data);
};

export default function Page() {
  const { data: historyData, error: historyError, isLoading: historyLoading, mutate } = useSWR<HistoryResponse>('/api/chat', fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  });
  
  // SWRのデータを直接使用してメッセージを表示
  const formattedMessages = historyData?.messages?.map((msg: HistoryMessage) => ({
    id: msg.id,
    role: msg.role,
    content: msg.content,
    createdAt: msg.createdAt ? new Date(msg.createdAt) : undefined,
  })) || [];

  const { input, handleInputChange, handleSubmit, isLoading, messages } = useChat({
    api: '/api/chat',
    initialMessages: formattedMessages,
    onFinish: () => {
      // メッセージが送信された後、履歴を再取得
      mutate();
    },
  });

  // 履歴データのローディング中
  if (historyLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">履歴を読み込み中...</div>
      </div>
    );
  }

  // 履歴データの取得エラー
  if (historyError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-500">履歴の読み込みに失敗しました</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 max-w-2xl mx-auto">
      <div className="w-full space-y-4 mb-8">
        {messages.map(message => (
          <div key={message.id} className="p-4 border rounded-lg">
            <strong className="text-blue-600">{message.role}:</strong>
            <div className="mt-2">
              <Streamdown>{message.content}</Streamdown>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="w-full flex gap-2">
        <input
          value={input}
          onChange={handleInputChange}
          disabled={isLoading}
          placeholder="Say something..."
          className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button 
          type="submit" 
          disabled={isLoading}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Submit
        </button>
      </form>
    </div>
  );
}
