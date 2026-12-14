import React, { useState, useRef, useEffect } from 'react';
import haptic from '../lib/haptics';
import { useBackToClose } from '../lib/hooks';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  role: 'assistant',
  text: "Hi — ask about Cris's projects, tech stack, experience, certifications, or contact info."
};

const QUICK_TOPICS = ['Projects', 'Skills', 'Experience', 'Resume', 'Contact'];

function parseTokens(text: string): React.ReactNode {
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(regex);

  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-foreground-custom">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <span
          key={i}
          className="px-1.5 py-0.5 rounded bg-foreground-custom/10 text-foreground-custom font-mono text-[11px]"
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const isExt = linkMatch[2].startsWith('http') || linkMatch[2].startsWith('mailto:');
      return (
        <a
          key={i}
          href={linkMatch[2]}
          target={isExt ? '_blank' : undefined}
          rel={isExt ? 'noopener noreferrer' : undefined}
          className="text-foreground-custom underline underline-offset-2 font-medium hover:opacity-75"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return part;
  });
}

function renderMessageContent(text: string, isUser: boolean) {
  if (isUser) {
    return <div className="whitespace-pre-wrap">{text}</div>;
  }

  const lines = text.split('\n');

  return (
    <div className="flex flex-col gap-1 text-xs leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
          const content = trimmed.replace(/^[•\-]\s*/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="w-1 h-1 rounded-full bg-foreground-custom/70 shrink-0 mt-2" />
              <span className="flex-1">{parseTokens(content)}</span>
            </div>
          );
        }

        const numMatch = trimmed.match(/^(\d+)\.\s*(.+)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="font-mono text-[10px] font-semibold text-muted-foreground-custom shrink-0 mt-0.5">
                {numMatch[1]}.
              </span>
              <span className="flex-1">{parseTokens(numMatch[2])}</span>
            </div>
          );
        }

        if (/^[A-Za-z\s&–—]+:$/.test(trimmed) && trimmed.length < 40) {
          return (
            <div key={idx} className="font-semibold text-foreground-custom tracking-tight mt-1">
              {parseTokens(trimmed)}
            </div>
          );
        }

        return (
          <p key={idx} className="leading-relaxed">
            {parseTokens(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

interface PortfolioAssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PortfolioAssistantPanel({ isOpen, onClose }: PortfolioAssistantPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recentSubmits = useRef<number[]>([]);

  useBackToClose(isOpen, onClose, 'assistant-panel');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 120);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(focusTimer);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  useEffect(() => {
    if (isOpen && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, loading, isOpen]);

  const showNotice = (msg: string, ms = 2500) => {
    setNotice(msg);
    setTimeout(() => setNotice((cur) => (cur === msg ? null : cur)), ms);
  };

  const handleClear = () => {
    haptic.tap();
    setMessages([WELCOME_MESSAGE]);
    setNotice(null);
  };

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    if (cooldown > 0) {
      showNotice(`Wait ${cooldown}s before sending again.`);
      return;
    }

    if (query.length > 250) {
      showNotice('Keep queries under 250 characters.');
      return;
    }

    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg && lastUserMsg.text.trim().toLowerCase() === query.toLowerCase()) {
      showNotice('Already answered above.');
      return;
    }

    if (/(.)\1{9,}/.test(query)) {
      showNotice('Invalid query.');
      return;
    }

    // Flood guard: max 5 submits per 10s
    const now = Date.now();
    recentSubmits.current = recentSubmits.current.filter((t) => now - t < 10000);
    if (recentSubmits.current.length >= 5) {
      setCooldown(5);
      showNotice('Too many rapid requests (5s pause).', 3000);
      return;
    }
    recentSubmits.current.push(now);

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setLoading(true);
    setNotice(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.text) {
        haptic.tick();
        setMessages((prev) => [...prev, { role: 'assistant', text: data.text }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: data?.text || 'Could not retrieve records right now.' },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Network error. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 sm:hidden"
        onClick={() => {
          haptic.tap();
          onClose();
        }}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-label="Portfolio Assistant"
        className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] sm:bottom-20 right-4 sm:right-7 z-50 w-[calc(100vw-2rem)] sm:w-96 max-w-sm h-[min(500px,calc(100dvh-5.5rem))] max-h-[calc(100dvh-5rem)] rounded-2xl bg-card-custom border border-border-custom shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-border-custom flex items-center justify-between gap-2 bg-background-custom">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-foreground-custom tracking-tight">
              Assistant
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear conversation"
                className="px-2 py-1 rounded-md border border-border-custom text-[10px] font-mono text-muted-foreground-custom hover:text-foreground-custom hover:border-border-strong transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                haptic.tap();
                onClose();
              }}
              aria-label="Close Assistant"
              className="w-7 h-7 rounded-md border border-border-custom text-muted-foreground-custom hover:text-foreground-custom hover:border-border-strong flex items-center justify-center transition-colors cursor-pointer text-xs"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 text-xs leading-relaxed overscroll-contain"
        >
          {messages.map((msg, i) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={i}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`px-3.5 py-2.5 rounded-xl max-w-[88%] text-xs ${
                    isUser
                      ? 'bg-foreground-custom text-background-custom rounded-br-xs'
                      : 'bg-elevated-custom text-foreground-custom border border-border-custom rounded-bl-xs'
                  }`}
                >
                  {renderMessageContent(msg.text, isUser)}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-elevated-custom border border-border-custom w-fit text-[11px] font-mono text-muted-foreground-custom">
              <span className="w-1.5 h-1.5 rounded-full bg-foreground-custom/60 animate-pulse" />
              <span>Searching...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Topics */}
        <div className="px-3.5 py-2 border-t border-border-custom flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-background-custom/70">
          {QUICK_TOPICS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading || cooldown > 0}
              onClick={() => handleSend(q)}
              className="shrink-0 text-[10px] font-mono px-2.5 py-1 rounded-full border border-border-custom bg-card-custom text-muted-foreground-custom hover:text-foreground-custom hover:border-border-strong disabled:opacity-40 cursor-pointer transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 border-t border-border-custom flex flex-col gap-1.5 bg-background-custom"
        >
          {notice && (
            <p className="text-[10px] font-mono text-muted-foreground-custom px-1">
              {notice}
            </p>
          )}
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              maxLength={250}
              value={input}
              disabled={loading || cooldown > 0}
              onChange={(e) => setInput(e.target.value)}
              placeholder={cooldown > 0 ? `Wait ${cooldown}s...` : 'Ask about projects, skills, CV...'}
              className="flex-1 bg-elevated-custom border border-border-custom rounded-lg px-3 py-1.5 text-xs text-foreground-custom placeholder:text-subtle-custom font-mono focus:outline-none focus:border-foreground-custom disabled:opacity-50 transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading || cooldown > 0}
              aria-label="Send query"
              className="p-2 rounded-lg bg-foreground-custom text-background-custom hover:opacity-90 active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
