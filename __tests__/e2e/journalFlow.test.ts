import { useJournalStore } from '@/store/useJournalStore';
import { DatabaseService } from '@/services/database';
import { FileStorageService } from '@/services/fileStorage';

describe('End-to-End Journal User Journey', () => {
  beforeEach(async () => {
    await DatabaseService.clearAll();
    useJournalStore.setState({
      entries: [],
      isLoading: false,
      searchQuery: '',
      selectedTag: null,
    });
  });

  it('completes the full flow: create entry -> view -> edit -> export -> delete', async () => {
    // 1. User captures a new journal entry
    const entryInput = {
      title: 'Colosseum at Dawn',
      note: 'Quiet morning walk before crowds arrive. Stunning ancient stones.',
      photoUri: 'file:///sample/colosseum.jpg',
      latitude: 41.8902,
      longitude: 12.4922,
      placeName: 'Rome, Italy',
      address: 'Piazza del Colosseo, 1, 00184 Roma RM, Italy',
      isFavorite: true,
    };

    const created = await useJournalStore.getState().createEntry(entryInput);

    expect(created.id).toBeTruthy();
    expect(created.title).toBe('Colosseum at Dawn');
    expect(created.isFavorite).toBe(true);

    // 2. Verify it is listed in the user's journal entries
    let entries = useJournalStore.getState().entries;
    expect(entries.length).toBe(1);
    expect(entries[0].id).toBe(created.id);

    // 3. User views detail by ID from Database
    const fetched = await DatabaseService.getEntryById(created.id);
    expect(fetched).not.toBeNull();
    expect(fetched?.title).toBe('Colosseum at Dawn');
    expect(fetched?.latitude).toBe(41.8902);

    // 4. User edits the note
    await useJournalStore.getState().updateEntry(created.id, {
      note: 'Quiet morning walk before crowds arrive. Grabbed espresso afterwards.',
    });

    const updated = useJournalStore.getState().entries.find((e) => e.id === created.id);
    expect(updated?.note).toContain('espresso');

    // 5. User exports all journal memories as JSON backup
    const exportResult = await FileStorageService.exportEntriesAsJson(useJournalStore.getState().entries);
    expect(exportResult).toBe(true);

    // 6. User deletes the entry
    await useJournalStore.getState().deleteEntry(created.id);
    entries = useJournalStore.getState().entries;
    expect(entries.length).toBe(0);

    const deletedCheck = await DatabaseService.getEntryById(created.id);
    expect(deletedCheck).toBeNull();
  });
});
