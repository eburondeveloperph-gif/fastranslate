/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { create } from 'zustand';

export interface HistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  lang1: string;
  lang2: string;
  timestamp: Date;
}

interface HistoryState {
  history: HistoryItem[];
  setHistory: (history: HistoryItem[]) => void;
  addHistoryItem: (item: {
    sourceText: string,
    translatedText: string,
    lang1: string,
    lang2: string,
  }) => void;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState>((set) => ({
  history: [],
  setHistory: (history) => set({ history }),
  addHistoryItem: (item) =>
    set((state) => ({
      history: [
        { ...item, id: Date.now().toString(), timestamp: new Date() },
        ...state.history,
      ],
    })),
  clearHistory: () => set({ history: [] }),
}));
