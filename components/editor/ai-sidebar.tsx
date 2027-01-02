"use client";

import { Bot, Download, FileText, Send, Sparkles, X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface AiSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

/** Starter prompts offered in the empty chat state. */
const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
];

/**
 * Canned assistant reply. No AI is wired up in this unit, so the assistant
 * bubble is only there to preview the layout.
 */
const PLACEHOLDER_REPLY =
  "Ghost AI is not connected yet — this is a UI preview. Your prompt was captured locally.";

const TAB_TRIGGER_CLASS =
  "rounded-lg text-copy-muted data-[state=active]:bg-ai/15 data-[state=active]:text-ai-text";
const TAB_CONTENT_CLASS =
  "min-h-0 flex-1 data-[state=active]:flex data-[state=active]:flex-col";
const PRIMARY_ACTION_CLASS = "bg-ai text-white hover:bg-ai/90";

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <div
      className={cn(
        "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
        isUser
          ? "ml-auto border-2 border-brand/50 bg-accent-dim text-copy-primary"
          : "mr-auto border border-surface-border bg-elevated text-ai-text",
      )}
    >
      {message.content}
    </div>
  );
}

/**
 * Floating AI workspace panel. It slides in from the right edge of the canvas
 * as a translucent card; the open/close state stays controlled by the parent.
 * The panel is UI only — no backend, Liveblocks, or AI generation yet.
 */
export function AiSidebar({ isOpen, onClose }: AiSidebarProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");

  function sendMessage(content: string) {
    const trimmed = content.trim();
    if (!trimmed) return;
    setMessages((previous) => [
      ...previous,
      { id: crypto.randomUUID(), role: "user", content: trimmed },
      { id: crypto.randomUUID(), role: "assistant", content: PLACEHOLDER_REPLY },
    ]);
    setDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(draft);
    }
  }

  return (
    <aside
      aria-label="AI Workspace"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "absolute inset-y-0 right-0 z-40 w-[26rem] p-3 transition-transform duration-200 ease-out",
        isOpen ? "translate-x-0" : "translate-x-full",
      )}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-surface-border bg-base/95 shadow-xl backdrop-blur-md">
        <header className="flex shrink-0 items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-elevated">
              <Bot className="h-4 w-4 text-ai-text" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-copy-primary">
                AI Workspace
              </h2>
              <p className="truncate text-xs text-copy-muted">
                Collaborate with Ghost AI
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close AI sidebar"
            className="text-copy-muted hover:bg-subtle hover:text-copy-primary"
          >
            <X className="h-4 w-4" />
          </Button>
        </header>

        <Tabs
          defaultValue="architect"
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <div className="px-4 pb-3">
            <TabsList className="h-9 w-full rounded-xl bg-subtle p-1">
              <TabsTrigger value="architect" className={TAB_TRIGGER_CLASS}>
                AI Architect
              </TabsTrigger>
              <TabsTrigger value="specs" className={TAB_TRIGGER_CLASS}>
                Specs
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="architect" className={TAB_CONTENT_CLASS}>
            <ScrollArea className="min-h-0 flex-1">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center">
                  <div className="flex size-12 items-center justify-center rounded-2xl border border-surface-border bg-elevated">
                    <Bot className="h-6 w-6 text-ai-text" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-copy-primary">
                      Your AI architecture partner
                    </p>
                    <p className="mt-1 text-xs text-copy-muted">
                      Describe a system and Ghost AI will help you shape the
                      architecture.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="rounded-full bg-subtle px-3 py-1.5 text-xs text-ai-text transition-colors hover:bg-elevated"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 px-4 py-3">
                  {messages.map((message) => (
                    <ChatBubble key={message.id} message={message} />
                  ))}
                </div>
              )}
            </ScrollArea>

            <div className="shrink-0 border-t border-surface-border p-3">
              <div className="flex items-end gap-2">
                <Textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Ghost AI to design something..."
                  aria-label="Message Ghost AI"
                  className="max-h-40 min-h-[72px] resize-none text-sm text-copy-primary"
                />
                <Button
                  size="icon"
                  onClick={() => sendMessage(draft)}
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className={PRIMARY_ACTION_CLASS}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="specs" className={TAB_CONTENT_CLASS}>
            <div className="flex flex-col gap-3 p-4">
              <Button className={cn("w-full", PRIMARY_ACTION_CLASS)}>
                <Sparkles className="h-4 w-4" />
                Generate Spec
              </Button>

              <div className="rounded-2xl border border-surface-border bg-elevated p-4">
                <div className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface">
                    <FileText className="h-4 w-4 text-ai-text" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-copy-primary">
                      E-commerce Backend Spec
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-copy-muted">
                      Service boundaries, data model, and API surface for the
                      storefront and checkout flow.
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled
                    aria-label="Download spec"
                    className="text-copy-faint"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </aside>
  );
}
