import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WatchlistItem {
  ticker: string;
  addedAt: string;
  notes?: string;
}

interface WatchlistState {
  items: WatchlistItem[];
  addToWatchlist: (ticker: string, notes?: string) => void;
  removeFromWatchlist: (ticker: string) => void;
  isInWatchlist: (ticker: string) => boolean;
  updateNotes: (ticker: string, notes: string) => void;
  clearWatchlist: () => void;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addToWatchlist: (ticker: string, notes?: string) => {
        const { items } = get();
        if (!items.find(item => item.ticker === ticker)) {
          set({
            items: [
              ...items,
              {
                ticker: ticker.toUpperCase(),
                addedAt: new Date().toISOString(),
                notes,
              },
            ],
          });
        }
      },

      removeFromWatchlist: (ticker: string) => {
        set({
          items: get().items.filter(item => item.ticker !== ticker.toUpperCase()),
        });
      },

      isInWatchlist: (ticker: string) => {
        return get().items.some(item => item.ticker === ticker.toUpperCase());
      },

      updateNotes: (ticker: string, notes: string) => {
        set({
          items: get().items.map(item =>
            item.ticker === ticker.toUpperCase()
              ? { ...item, notes }
              : item
          ),
        });
      },

      clearWatchlist: () => {
        set({ items: [] });
      },
    }),
    {
      name: 'bullishiq-watchlist',
    }
  )
);

