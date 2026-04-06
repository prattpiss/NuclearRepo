import { create } from 'zustand';
import type { UserProgress } from '../types';

const STORAGE_KEY = 'nuklearlab-progress';

function loadProgress(): UserProgress {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch { /* ignore */ }
  return {
    chaptersVisited: [],
    formulasMastered: {},
    quizHistory: [],
    simulationsUsed: [],
    streak: 0,
    lastActive: new Date().toISOString(),
    totalStudyTime: 0,
  };
}

interface AppState {
  sidebarOpen: boolean;
  searchQuery: string;
  progress: UserProgress;
  toggleSidebar: () => void;
  setSearchQuery: (q: string) => void;
  visitChapter: (id: string) => void;
  trackSimulation: (id: string) => void;
  updateProgress: (p: Partial<UserProgress>) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  sidebarOpen: true,
  searchQuery: '',
  progress: loadProgress(),

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSearchQuery: (q) => set({ searchQuery: q }),

  visitChapter: (id) => {
    const { progress } = get();
    if (!progress.chaptersVisited.includes(id)) {
      const updated = {
        ...progress,
        chaptersVisited: [...progress.chaptersVisited, id],
        lastActive: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      set({ progress: updated });
    }
  },

  trackSimulation: (id) => {
    const { progress } = get();
    if (!progress.simulationsUsed.includes(id)) {
      const updated = {
        ...progress,
        simulationsUsed: [...progress.simulationsUsed, id],
        lastActive: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      set({ progress: updated });
    }
  },

  updateProgress: (p) => {
    const { progress } = get();
    const updated = { ...progress, ...p, lastActive: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ progress: updated });
  },
}));
