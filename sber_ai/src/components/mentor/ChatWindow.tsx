"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Send, Bot, User, Sparkles, Paperclip, MoreHorizontal, RefreshCw, Plus, Trash2, Pencil } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import Logger from "@/lib/logger";
import { unlockAchievement } from "@/lib/achievements";

/**
 * Message interface for the chat history
 */
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

type ChatThread = {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
};

/**
 * Constants for initial state and mock responses
 */
const INITIAL_AI_MESSAGE = "Привет! Я твой AI-наставник. Мы можем изучить физику, химию, основы AI или просто поболтать. С чего начнем?";

/**
 * ChatWindow Component
 * Provides an interactive AI-mentor chat interface with auto-scrolling and typing simulation.
 */
export function ChatWindow() {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>("");
  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [activeThreadId, threads]
  );
  const messages = useMemo(() => activeThread?.messages ?? [], [activeThread]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const bcRef = useRef<BroadcastChannel | null>(null);

  // Set initial message after mount to avoid hydration mismatch
  useEffect(() => {
    setIsMounted(true);
    try {
      const raw = localStorage.getItem("sber_mentor_chats_v1");
      const parsed = raw ? (JSON.parse(raw) as ChatThread[]) : null;
      if (parsed && Array.isArray(parsed) && parsed.length > 0) {
        setThreads(parsed);
        setActiveThreadId(parsed[0].id);
        return;
      }
    } catch {
      // ignore
    }

    const initialThread: ChatThread = {
      id: crypto?.randomUUID?.() ?? Date.now().toString(),
      title: "Новый чат",
      updatedAt: Date.now(),
      messages: [
        {
          id: "1",
          role: "assistant",
          content: INITIAL_AI_MESSAGE,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ],
    };
    setThreads([initialThread]);
    setActiveThreadId(initialThread.id);
  }, []);

  useEffect(() => {
    try {
      bcRef.current = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("sber_mentor_chats") : null;
    } catch {
      bcRef.current = null;
    }

    const onMessage = (ev: MessageEvent) => {
      const data = ev.data as unknown;
      if (!data || typeof data !== "object") return;
      const obj = data as Record<string, unknown>;
      if (obj.type !== "sync") return;
      const next = obj.threads;
      if (Array.isArray(next)) {
        setThreads(next as ChatThread[]);
      }
    };

    bcRef.current?.addEventListener("message", onMessage);
    const onStorage = () => {
      try {
        const raw = localStorage.getItem("sber_mentor_chats_v1");
        const parsed = raw ? (JSON.parse(raw) as ChatThread[]) : [];
        if (Array.isArray(parsed)) setThreads(parsed);
      } catch {
        // ignore
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      bcRef.current?.removeEventListener("message", onMessage);
      bcRef.current?.close();
      bcRef.current = null;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    try {
      localStorage.setItem("sber_mentor_chats_v1", JSON.stringify(threads));
      bcRef.current?.postMessage({ type: "sync", threads });
    } catch {
      // ignore
    }
  }, [isMounted, threads]);

  /**
   * Auto-scroll to bottom whenever messages or typing state changes
   */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  /**
   * Handles sending a message, updating the UI, and calling the AI Mentor API
   */
  const handleSend = useCallback(async () => {
    if (!input.trim() || isTyping) return;
    if (!activeThread) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, messages: [...t.messages, userMsg], updatedAt: Date.now(), title: t.title || "Новый чат" }
          : t
      )
    );
    setInput("");
    setIsTyping(true);

    try {
      // Call the real API
      const result = await api.mentor.sendMessage(input);
      
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: result.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? { ...t, messages: [...t.messages, assistantMsg], updatedAt: Date.now() }
            : t
        )
      );
      await unlockAchievement("first_message");

    } catch (error) {
      Logger.error("Failed to get response from AI Mentor", error);
      
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Извини, произошла ошибка при связи с сервером. Попробуй еще раз позже.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? { ...t, messages: [...t.messages, errorMsg], updatedAt: Date.now() }
            : t
        )
      );
    } finally {
      setIsTyping(false);
    }
  }, [activeThread, input, isTyping]);

  /**
   * Clears the chat history to the initial state
   */
  const clearChat = useCallback(() => {
    if (!activeThread) return;
    const next: Message[] = [
      {
        id: "1",
        role: "assistant",
        content: INITIAL_AI_MESSAGE,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ];
    setThreads((prev) =>
      prev.map((t) => (t.id === activeThread.id ? { ...t, messages: next, updatedAt: Date.now() } : t))
    );
  }, [activeThread]);

  const createChat = useCallback(() => {
    const thread: ChatThread = {
      id: crypto?.randomUUID?.() ?? Date.now().toString(),
      title: "Новый чат",
      updatedAt: Date.now(),
      messages: [
        {
          id: "1",
          role: "assistant",
          content: INITIAL_AI_MESSAGE,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ],
    };
    setThreads((prev) => [thread, ...prev].sort((a, b) => b.updatedAt - a.updatedAt));
    setActiveThreadId(thread.id);
  }, []);

  const renameChat = useCallback(
    (id: string) => {
      const current = threads.find((t) => t.id === id);
      const name = window.prompt("Название чата", current?.title ?? "Новый чат");
      if (!name) return;
      setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, title: name } : t)));
    },
    [threads]
  );

  const deleteChat = useCallback(
    (id: string) => {
      const next = threads.filter((t) => t.id !== id);
      setThreads(next);
      if (activeThreadId === id) {
        setActiveThreadId(next[0]?.id ?? "");
      }
    },
    [activeThreadId, threads]
  );

  if (!isMounted) return null;

  return (
    <div className="flex h-full glass-card overflow-hidden elevation-2 border-zinc-200 dark:border-zinc-800 shadow-2xl">
      <div className="w-64 border-r border-zinc-100 dark:border-zinc-800 bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md flex flex-col">
        <div className="p-4 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800">
          <div className="text-xs font-black uppercase tracking-widest text-zinc-400">Чаты</div>
          <button
            onClick={createChat}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-sber-green transition-colors"
            aria-label="Новый чат"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {threads
            .slice()
            .sort((a, b) => b.updatedAt - a.updatedAt)
            .map((t) => {
              const active = t.id === activeThreadId;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveThreadId(t.id)}
                  className={
                    active
                      ? "w-full p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left"
                      : "w-full p-3 rounded-2xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left"
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-bold truncate">{t.title}</div>
                    <div className="flex items-center gap-1">
                      <span
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          renameChat(t.id);
                        }}
                        className="p-1 rounded-lg text-zinc-400 hover:text-sber-green"
                        role="button"
                        aria-label="Переименовать чат"
                      >
                        <Pencil size={14} />
                      </span>
                      <span
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          deleteChat(t.id);
                        }}
                        className="p-1 rounded-lg text-zinc-400 hover:text-red-500"
                        role="button"
                        aria-label="Удалить чат"
                      >
                        <Trash2 size={14} />
                      </span>
                    </div>
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mt-1">
                    {new Date(t.updatedAt).toLocaleString()}
                  </div>
                </button>
              );
            })}
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl sber-gradient-bg flex items-center justify-center elevation-1">
              <Bot className="text-white w-6 h-6" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-sber-green border-2 border-white dark:border-zinc-900 animate-pulse" />
          </div>
          <div>
            <h3 className="font-black text-sm text-zinc-900 dark:text-white tracking-tight">Сбер Наставник</h3>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-sber-green" />
              <span className="text-[10px] font-black text-sber-green uppercase tracking-widest">Active Intelligence</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={clearChat}
            className="p-2 rounded-lg hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 text-zinc-400 transition-colors"
            title="Очистить чат"
          >
            <RefreshCw size={18} />
          </button>
          <button className="p-2 rounded-lg hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 text-zinc-400 transition-colors">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 bg-zinc-50/20 dark:bg-zinc-950/20"
      >
        <AnimatePresence mode="popLayout">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex gap-3 max-w-[85%] md:max-w-[720px] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center elevation-1 ${
                  msg.role === "user" ? "bg-sber-green text-white" : "bg-white dark:bg-zinc-800 text-sber-green border border-zinc-100 dark:border-zinc-700"
                }`}>
                  {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className={`px-5 py-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${
                    msg.role === "user" 
                      ? "bg-sber-green text-white rounded-tr-none" 
                      : "bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-tl-none border border-zinc-100 dark:border-zinc-700"
                  }`}>
                    <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                  </div>
                  <span className={`text-[9px] font-black text-zinc-400 uppercase tracking-widest ${msg.role === "user" ? "text-right" : "text-left"}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-white dark:bg-zinc-800 px-5 py-3 rounded-2xl rounded-tl-none border border-zinc-100 dark:border-zinc-700 flex gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 bg-sber-green/40 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-sber-green/60 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 bg-sber-green rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md border-t border-zinc-100 dark:border-zinc-800">
        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            <button className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-sber-green transition-all">
              <Paperclip size={18} />
            </button>
            <div className="flex-1 relative group">
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Задай вопрос наставнику..."
                className="w-full bg-zinc-100 dark:bg-zinc-800 border-2 border-transparent focus:border-sber-green/30 rounded-2xl py-3 px-5 text-sm outline-none transition-all placeholder:text-zinc-400 font-medium"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <Sparkles size={16} className="text-sber-green animate-pulse" />
              </div>
            </div>
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className={`p-3 rounded-2xl transition-all elevation-1 ${
                input.trim() && !isTyping 
                  ? "sber-gradient-bg text-white shadow-lg shadow-sber-green/20 scale-105 active:scale-95" 
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
              }`}
            >
              <Send size={20} />
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {["Как работает нейрон?", "Что такое гравитация?", "Синтез воды"].map((hint, i) => (
              <button 
                key={i}
                onClick={() => {setInput(hint);}}
                className="whitespace-nowrap px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/50 text-[10px] font-black text-zinc-500 hover:text-sber-green hover:bg-sber-green/5 border border-transparent hover:border-sber-green/20 transition-all uppercase tracking-widest"
              >
                {hint}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
