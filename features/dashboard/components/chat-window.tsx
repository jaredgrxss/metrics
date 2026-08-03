import { Send, X } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

export type ChatWindowMessage = {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

type ChatWindowProps = {
  chatId: string;
  messages: ChatWindowMessage[];
  periodLabel: string;
  onClose: () => void;
};

export default function ChatWindow({
  chatId,
  messages,
  periodLabel,
  onClose,
}: ChatWindowProps) {
  const [draft, setDraft] = useState("");

  return (
    <div
      className="fixed inset-0 z-50 flex bg-white text-black"
      data-chat-id={chatId}
    >
      <section className="flex h-full w-full flex-col bg-white">
        <header className="flex shrink-0 items-center justify-between border-b border-black/10 px-4 py-3">
          <div className="min-w-0 md:mx-auto">
            <p className="truncate text-sm md:text-lg md:text-center font-semibold tracking-[-0.02em]">
              {periodLabel}
            </p>
            <p className="text-xs md:text-base md:text-center text-black/40">
              Ask about this week
            </p>
          </div>

          <button
            type="button"
            aria-label="Close chat"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full text-black/45 transition hover:bg-black/[0.04] hover:text-black"
          >
            <X className="size-4 cursor-pointer" />
          </button>
        </header>

        <div className="flex-1 space-y-7 md:mx-20 overflow-y-auto px-5 pb-6 pt-5">
          {messages.map((message) => {
            const isUser = message.role === "user";

            if (isUser) {
              return (
                <div
                  key={`${message.role}-${message.createdAt}`}
                  className="flex justify-end"
                >
                  <div className="max-w-[82%] rounded-2xl rounded-br-md bg-black px-3.5 py-2.5 text-sm leading-6 text-white shadow-sm">
                    {message.content}
                  </div>
                </div>
              );
            }

            return (
              <div key={`${message.role}-${message.createdAt}`}>
                <div className="max-w-[38rem] text-[15px] md:text-[17px] leading-7 tracking-[-0.01em] text-black/72">
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => (
                        <p className="mb-4 last:mb-0">{children}</p>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-semibold text-black/85">
                          {children}
                        </strong>
                      ),
                      ul: ({ children }) => (
                        <ul className="mb-4 list-disc space-y-1 pl-5 last:mb-0">
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="mb-4 list-decimal space-y-1 pl-5 last:mb-0">
                          {children}
                        </ol>
                      ),
                      li: ({ children }) => <li>{children}</li>,
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              </div>
            );
          })}
        </div>

        <form
          className="shrink-0 border-t border-black/10 bg-white px-4 pb-5 pt-3"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="flex items-end gap-2 rounded-3xl border border-black/10 bg-white p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_10px_24px_rgba(0,0,0,0.055)] transition focus-within:border-black/25 focus-within:ring-2 focus-within:ring-black/5">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={1}
              placeholder="Ask a follow-up..."
              className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-5 text-black caret-black outline-none placeholder:text-black/35"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-black text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:bg-black/15"
              aria-label="Send message"
            >
              <Send className="size-4" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
