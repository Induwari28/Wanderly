import { describe, expect, it, jest } from '@jest/globals';
import journalReducer, {
  deleteTravelNote,
  hydrateJournal,
  upsertTravelNote,
} from '../journalSlice';
import { TravelNote } from '../../../types/models';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
}));

const sampleNote: TravelNote = {
  id: 'note_1',
  countryCode: 'LKA',
  countryName: 'Sri Lanka',
  title: 'Ella Nine Arch Bridge',
  body: 'Watched the morning blue train cross the viaduct.',
  visitDate: '2026-12-12',
  photoUris: ['file:///ella.jpg'],
  isFavorite: true,
  updatedAt: '2026-12-12T10:00:00.000Z',
};

describe('journalSlice', () => {
  it('hydrates initial notes cleanly', () => {
    const state = journalReducer(undefined, {
      type: hydrateJournal.fulfilled.type,
      payload: [sampleNote],
    });
    expect(state.hydrated).toBe(true);
    expect(state.notes).toHaveLength(1);
    expect(state.notes[0].countryCode).toBe('LKA');
  });

  it('removes temporary blob photo URIs when hydrating notes', () => {
    const state = journalReducer(undefined, {
      type: hydrateJournal.fulfilled.type,
      payload: [
        {
          ...sampleNote,
          photoUris: ['blob:https://wanderly.test/temp-photo', 'data:image/jpeg;base64,abc'],
        },
      ],
    });

    expect(state.notes[0].photoUris).toEqual(['data:image/jpeg;base64,abc']);
  });

  it('adds and updates a travel note via upsertTravelNote.fulfilled', () => {
    const added = journalReducer(undefined, {
      type: upsertTravelNote.fulfilled.type,
      payload: [sampleNote],
    });
    expect(added.notes[0].title).toBe('Ella Nine Arch Bridge');

    const editedNote = { ...sampleNote, title: 'Updated Ella Hike' };
    const updated = journalReducer(added, {
      type: upsertTravelNote.fulfilled.type,
      payload: [editedNote],
    });
    expect(updated.notes[0].title).toBe('Updated Ella Hike');
  });

  it('removes a travel note via deleteTravelNote.fulfilled', () => {
    const populated = journalReducer(undefined, {
      type: hydrateJournal.fulfilled.type,
      payload: [sampleNote],
    });
    const cleared = journalReducer(populated, {
      type: deleteTravelNote.fulfilled.type,
      payload: [],
    });
    expect(cleared.notes).toHaveLength(0);
  });
});