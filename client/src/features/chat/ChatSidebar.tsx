'use client';

import type { FormEvent, RefObject } from 'react';
import { MessageSquare, Send, ThumbsDown, ThumbsUp } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChatMessage, ChatState, PartnerInfo } from './types';

interface ChatSidebarProps {
  messages: ChatMessage[];
  partnerTyping: boolean;
  autoTranslate: boolean;
  language: string;
  chatState: ChatState;
  lastPartner: PartnerInfo | null;
  ratingSubmitted: 'up' | 'down' | null;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  draft: string;
  isInActiveSession: boolean;
  onRate: (rating: 'up' | 'down') => void;
  onDraftChange: (value: string) => void;
  onSend: (e: FormEvent) => void;
}

export function ChatSidebar({
  messages,
  partnerTyping,
  autoTranslate,
  language,
  chatState,
  lastPartner,
  ratingSubmitted,
  messagesEndRef,
  draft,
  isInActiveSession,
  onRate,
  onDraftChange,
  onSend,
}: ChatSidebarProps) {
  return (
    <aside className="lg:col-span-4 rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] flex flex-col h-[480px] lg:h-full transition-colors">
      <div className="border-b border-neutral-200 dark:border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-500" />
          <h2 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
            Conversation
          </h2>
        </div>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {autoTranslate ? `Translating to ${language.toUpperCase()}` : 'Original text'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-neutral-500 dark:text-neutral-400 px-4">
            <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              No messages yet
            </p>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              When matched, messages appear here with optional real-time translation.
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <motion.p
                    key={msg.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.16 }}
                    className="text-center text-xs text-neutral-500 dark:text-neutral-400 py-1"
                  >
                    {msg.text}
                  </motion.p>
                );
              }
              const isMe = msg.sender === 'me';
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      isMe
                        ? 'bg-blue-600 text-white'
                        : 'bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-white/10'
                    }`}
                  >
                    <p>{msg.translatedText || msg.text}</p>
                    {msg.translatedText && msg.translatedText !== msg.text && (
                      <p
                        className={`mt-1 pt-1 border-t text-[11px] ${
                          isMe
                            ? 'border-white/20 text-blue-100'
                            : 'border-neutral-200 dark:border-white/15 text-neutral-600 dark:text-neutral-300'
                        }`}
                      >
                        Original: {msg.text}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {partnerTyping && (
          <p className="text-xs text-neutral-500 dark:text-neutral-400 italic">
            Partner is typing…
          </p>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Partner Rating after Disconnect */}
      {chatState === 'disconnected' && lastPartner && (
        <div className="border-t border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0E0A1C] px-4 py-3 flex items-center justify-between gap-3">
          <span className="text-xs text-neutral-700 dark:text-neutral-300">
            Rate chat with {lastPartner.display_name}
          </span>
          {ratingSubmitted ? (
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Thanks for rating
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onRate('up')}
                aria-label="Thumbs up"
                className="rounded-lg border border-neutral-300 dark:border-white/15 p-1.5 text-neutral-700 dark:text-neutral-200 hover:bg-blue-600/15 hover:border-blue-500 cursor-pointer"
              >
                <ThumbsUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onRate('down')}
                aria-label="Thumbs down"
                className="rounded-lg border border-neutral-300 dark:border-white/15 p-1.5 text-neutral-700 dark:text-neutral-200 hover:bg-red-600/15 hover:border-red-500 cursor-pointer"
              >
                <ThumbsDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Message Input */}
      <form
        onSubmit={onSend}
        className="border-t border-neutral-200 dark:border-white/10 p-3 flex items-center gap-2"
      >
        <input
          type="text"
          disabled={!isInActiveSession}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder={isInActiveSession ? 'Type a message…' : 'Match to start messaging'}
          className="flex-1 rounded-lg border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-[#0E0A1C] px-3.5 py-2 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-blue-600 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!isInActiveSession || !draft.trim()}
          aria-label="Send message"
          className="rounded-lg bg-blue-600 p-2.5 text-white hover:bg-blue-700 disabled:opacity-40 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </aside>
  );
}
