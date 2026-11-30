export interface JournalEntry {
  id: string;
  title: string;
  note: string;
  photoUri: string;
  latitude: number;
  longitude: number;
  placeName: string;
  address?: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  isFavorite: boolean;
  tags?: string[];
}

export type CreateJournalEntryDTO = Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt' | 'isFavorite'> & {
  isFavorite?: boolean;
};

export type UpdateJournalEntryDTO = Partial<Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>>;

export interface AppSettings {
  hasCompletedOnboarding: boolean;
  biometricLockEnabled: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: {
    hour: number;
    minute: number;
  };
  themePreference: 'system' | 'light' | 'dark';
}
