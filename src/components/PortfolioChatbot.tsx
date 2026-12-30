import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const STARTER_PROMPTS = [
  'What is LexGraph AI?',
  "What are Dhruv's evaluation metrics?",
  'List his technical skills',
  'How can I contact Dhruv?',
];

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi! I'm Dhruv's portfolio assistant. Ask me about LexGraph AI, his hybrid GraphRAG architecture, technical skills, education, certifications, or how to get in touch.",
};

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g);
    return (
      <span key={lineIdx} className="block min-h-[1.2em]">
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={partIdx} className="font-semibold text-light-on-surface">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (/^https?:\/\//.test(part)) {
            const cleanUrl = part.replace(/[.,;]+$/, '');
            const trailing = part.slice(cleanUrl.length);
            return (
              <span key={partIdx}>
                <a
                  href={cleanUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-light-primary underline break-all hover:text-light-primary-container"
                >
                  {cleanUrl.replace(/^https?:\/\//, '')}
                </a>
                {trailing}
              </span>
            );
          }
          return <span key={partIdx}>{part}</span>;
        })}
      </span>
    );
  });
}

export function PortfolioChatbot() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, isLoading]);

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setErrorMsg(null);
    setIsLoading(true);

    const assistantId = `assistant-${Date.now()}`;

    try {
      const payloadMessages = nextMessages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({ messages: payloadMessages }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(
          errData.error ||
            'Unable to get a response right now. Please try again.',
        );
      }

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let createdBubble = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const rawEvent of events) {
            const line = rawEvent
              .split('\n')
              .find((l) => l.startsWith('data:'));
            if (!line) continue;
            const jsonText = line.slice(5).trim();
            if (!jsonText) continue;

            let payload: {
              delta?: string;
              error?: string;
              done?: boolean;
            };
            try {
              payload = JSON.parse(jsonText) as {
                delta?: string;
                error?: string;
                done?: boolean;
              };
            } catch {
              continue;
            }

            if (payload.error) {
              throw new Error(payload.error);
            }

            if (payload.delta) {
              accumulated += payload.delta;
              if (!createdBubble) {
                createdBubble = true;
                setMessages((prev) => [
                  ...prev,
                  { id: assistantId, role: 'assistant', text: accumulated },
                ]);
              } else {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, text: accumulated } : m,
                  ),
                );
              }
            }
          }
        }

        if (!createdBubble) {
          throw new Error('No reply was returned. Please try again.');
        }
      } else {
        const data = (await response.json().catch(() => ({}))) as {
          reply?: string;
          error?: string;
        };

        if (!data.reply) {
          throw new Error(
            data.error ||
              'Unable to get a response right now. Please try again.',
          );
        }

        setMessages((prev) => [
          ...prev,
          { id: assistantId, role: 'assistant', text: data.reply! },
        ]);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the assistant right now.';
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  const handleClear = () => {
    setMessages([WELCOME_MESSAGE]);
    setErrorMsg(null);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-gutter-sm">
      {isOpen && (
        <section
          aria-label="Portfolio Assistant Chat"
          className="w-[calc(100vw-2.5rem)] sm:w-[390px] h-[520px] max-h-[calc(100vh-7rem)] rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <header className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-b border-light-outline-variant/70 flex items-center justify-between gap-gutter-sm shrink-0">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="font-mono text-mono-sm text-light-secondary">
                RESUME-GROUNDED ASSISTANT
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface truncate">
                Ask about Dhruv
              </h2>
            </div>

            <div className="flex items-center gap-gutter-xs shrink-0">
              <button
                type="button"
                onClick={handleClear}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  restart_alt
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-gutter-md py-gutter-md flex flex-col gap-gutter-sm bg-light-surface">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={
                    msg.role === 'user'
                      ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm font-body text-body-md'
                      : 'max-w-[90%] rounded-2xl rounded-bl-sm bg-light-surface-container-lowest border border-light-outline-variant/80 text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md shadow-xs'
                  }
                >
                  {msg.role === 'assistant' ? renderFormattedText(msg.text) : msg.text}
                </div>
              </div>
            ))}

            {messages.length === 1 && !isLoading && (
              <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-full bg-light-secondary-container/75 text-light-on-secondary-container px-gutter-md py-1.5 font-label text-label-md hover:opacity-90 cursor-pointer text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm bg-light-surface-container-lowest border border-light-outline-variant/80 text-light-on-surface-variant px-gutter-md py-gutter-sm font-mono text-mono-sm">
                  Thinking...
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-light-error-container text-light-on-error-container px-gutter-md py-gutter-sm font-body text-body-md"
              >
                {errorMsg}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-gutter-sm bg-light-surface-container-lowest border-t border-light-outline-variant/70 flex items-end gap-gutter-sm shrink-0"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={1500}
              placeholder="Ask about LexGraph AI, skills, education..."
              aria-label="Ask a question about Dhruv Sharma"
              className="flex-1 resize-none rounded-xl bg-light-surface-container-low border border-light-outline-variant/80 px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-light-primary max-h-28"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-45 disabled:cursor-not-allowed shrink-0 cursor-pointer transition-transform active:scale-95"
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                send
              </span>
            </button>
          </form>
        </section>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close portfolio chatbot' : 'Open portfolio chatbot'}
        className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg shadow-xl border border-light-primary-container transition-transform duration-state-change ease-state-change hover:bg-light-primary-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 cursor-pointer"
      >
        <span
          className="material-symbols-outlined text-title-md"
          aria-hidden="true"
        >
          {isOpen ? 'close' : 'forum'}
        </span>
        <span>{isOpen ? 'Close Chat' : 'Ask about Dhruv'}</span>
      </button>
    </div>
  );
}
