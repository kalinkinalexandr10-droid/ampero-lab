import { create } from "zustand";
import { persist } from "zustand/middleware";

import { MESSAGES_MAX, type ChatMessage } from "@/lib/ai/schema";

interface ChatStore {
  messages: ChatMessage[];
  set: (messages: ChatMessage[]) => void;
}

/** Переписка живёт только в этом браузере. */
export const useChat = create<ChatStore>()(
  persist(
    (set) => ({
      messages: [],
      // На один меньше предела: следующий вопрос должен поместиться
      set: (messages) => set({ messages: messages.slice(1 - MESSAGES_MAX) }),
    }),
    { name: "chat", skipHydration: true },
  ),
);
