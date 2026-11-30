import { create } from 'zustand';
import { JournalEntry, CreateJournalEntryDTO, UpdateJournalEntryDTO } from '../types/journal';
import { DatabaseService } from '../services/database';
import { FileStorageService } from '../services/fileStorage';
import { HapticsUtil } from '../utils/haptics';

interface JournalState {
  entries: JournalEntry[];
  isLoading: boolean;
  searchQuery: string;
  selectedTag: string | null;

  // Actions
  fetchEntries: () => Promise<void>;
  createEntry: (dto: CreateJournalEntryDTO) => Promise<JournalEntry>;
  updateEntry: (id: string, updates: UpdateJournalEntryDTO) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedTag: (tag: string | null) => void;
}

export const useJournalStore = create<JournalState>((set, get) => ({
  entries: [],
  isLoading: false,
  searchQuery: '',
  selectedTag: null,

  fetchEntries: async () => {
    set({ isLoading: true });
    try {
      const entries = await DatabaseService.getAllEntries();
      set({ entries, isLoading: false });
    } catch (err) {
      console.warn('Failed to fetch entries:', err);
      set({ isLoading: false });
    }
  },

  createEntry: async (dto: CreateJournalEntryDTO) => {
    // 1. Save photo locally
    const savedPhotoUri = await FileStorageService.savePhotoLocally(dto.photoUri);

    // 2. Insert into SQLite
    const newEntry = await DatabaseService.insertEntry({
      ...dto,
      photoUri: savedPhotoUri,
    });

    HapticsUtil.success();

    // 3. Update store state
    set((state) => ({
      entries: [newEntry, ...state.entries],
    }));

    return newEntry;
  },

  updateEntry: async (id: string, updates: UpdateJournalEntryDTO) => {
    let finalUpdates = { ...updates };
    if (updates.photoUri && !updates.photoUri.startsWith('file://')) {
      finalUpdates.photoUri = await FileStorageService.savePhotoLocally(updates.photoUri);
    }

    const updated = await DatabaseService.updateEntry(id, finalUpdates);
    if (updated) {
      HapticsUtil.light();
      set((state) => ({
        entries: state.entries.map((e) => (e.id === id ? updated : e)),
      }));
    }
  },

  deleteEntry: async (id: string) => {
    const entry = get().entries.find((e) => e.id === id);
    if (!entry) return;

    HapticsUtil.medium();

    // Delete photo file
    await FileStorageService.deletePhoto(entry.photoUri);

    // Delete from DB
    await DatabaseService.deleteEntry(id);

    set((state) => ({
      entries: state.entries.filter((e) => e.id !== id),
    }));
  },

  toggleFavorite: async (id: string) => {
    const entry = get().entries.find((e) => e.id === id);
    if (!entry) return;

    HapticsUtil.selection();
    const updated = await DatabaseService.updateEntry(id, {
      isFavorite: !entry.isFavorite,
    });

    if (updated) {
      set((state) => ({
        entries: state.entries.map((e) => (e.id === id ? updated : e)),
      }));
    }
  },

  setSearchQuery: (searchQuery: string) => set({ searchQuery }),
  setSelectedTag: (selectedTag: string | null) => set({ selectedTag }),
}));
