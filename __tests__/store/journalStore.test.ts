import { useJournalStore } from '@/store/useJournalStore';
import { DatabaseService } from '@/services/database';

describe('useJournalStore', () => {
  beforeEach(async () => {
    // Reset database & store before each test
    await DatabaseService.clearAll();
    useJournalStore.setState({
      entries: [],
      isLoading: false,
      searchQuery: '',
      selectedTag: null,
    });
  });

  it('initializes with empty entries', () => {
    const state = useJournalStore.getState();
    expect(state.entries).toEqual([]);
    expect(state.isLoading).toBe(false);
  });

  it('creates an entry and adds it to state', async () => {
    const entryData = {
      title: 'Sunrise in Kyoto',
      note: 'The morning mist over the Arashiyama bamboo grove was magical.',
      photoUri: 'file:///path/to/kyoto.jpg',
      latitude: 35.0116,
      longitude: 135.7681,
      placeName: 'Kyoto, Japan',
      address: 'Arashiyama, Kyoto',
      isFavorite: false,
    };

    const newEntry = await useJournalStore.getState().createEntry(entryData);

    expect(newEntry).toBeDefined();
    expect(newEntry.id).toBeDefined();
    expect(newEntry.title).toBe('Sunrise in Kyoto');
    expect(newEntry.placeName).toBe('Kyoto, Japan');

    const state = useJournalStore.getState();
    expect(state.entries.length).toBe(1);
    expect(state.entries[0].id).toBe(newEntry.id);
  });

  it('updates an existing entry', async () => {
    const created = await useJournalStore.getState().createEntry({
      title: 'Original Title',
      note: 'Original Note',
      photoUri: 'file:///test.jpg',
      latitude: 40.7128,
      longitude: -74.006,
      placeName: 'New York, USA',
    });

    await useJournalStore.getState().updateEntry(created.id, {
      title: 'Updated Manhattan Skyline',
      note: 'Sunset views from the High Line',
    });

    const state = useJournalStore.getState();
    const updated = state.entries.find((e) => e.id === created.id);

    expect(updated).toBeDefined();
    expect(updated?.title).toBe('Updated Manhattan Skyline');
    expect(updated?.note).toBe('Sunset views from the High Line');
  });

  it('toggles favorite status on an entry', async () => {
    const created = await useJournalStore.getState().createEntry({
      title: 'Santorini Sunset',
      note: 'Oia cliffside',
      photoUri: 'file:///santorini.jpg',
      latitude: 36.3932,
      longitude: 25.4615,
      placeName: 'Santorini, Greece',
      isFavorite: false,
    });

    expect(useJournalStore.getState().entries[0].isFavorite).toBe(false);

    await useJournalStore.getState().toggleFavorite(created.id);
    expect(useJournalStore.getState().entries[0].isFavorite).toBe(true);

    await useJournalStore.getState().toggleFavorite(created.id);
    expect(useJournalStore.getState().entries[0].isFavorite).toBe(false);
  });

  it('deletes an entry from state', async () => {
    const created = await useJournalStore.getState().createEntry({
      title: 'Eiffel Tower Night',
      note: 'Twinkling lights',
      photoUri: 'file:///paris.jpg',
      latitude: 48.8584,
      longitude: 2.2945,
      placeName: 'Paris, France',
    });

    expect(useJournalStore.getState().entries.length).toBe(1);

    await useJournalStore.getState().deleteEntry(created.id);
    expect(useJournalStore.getState().entries.length).toBe(0);
  });
});
