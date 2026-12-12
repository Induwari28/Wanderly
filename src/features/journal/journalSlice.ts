import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { loadJson, saveJson, STORAGE_KEYS } from '../../storage/storage';
import { TravelNote } from '../../types/models';

interface JournalState {
  notes: TravelNote[];
  hydrated: boolean;
}

const initialState: JournalState = {
  notes: [],
  hydrated: false,
};

export const hydrateJournal = createAsyncThunk('journal/hydrate', async () => {
  const saved = await loadJson<TravelNote[]>(STORAGE_KEYS.TRAVEL_NOTES);
  return saved ?? [];
});

export const upsertTravelNote = createAsyncThunk(
  'journal/upsert',
  async (note: TravelNote, { getState }) => {
    const state = getState() as { journal: JournalState };
    const exists = state.journal.notes.some((n) => n.id === note.id);
    const updated = exists
      ? state.journal.notes.map((n) => (n.id === note.id ? note : n))
      : [note, ...state.journal.notes];
    await saveJson(STORAGE_KEYS.TRAVEL_NOTES, updated);
    return updated;
  }
);

export const deleteTravelNote = createAsyncThunk(
  'journal/delete',
  async (noteId: string, { getState }) => {
    const state = getState() as { journal: JournalState };
    const updated = state.journal.notes.filter((n) => n.id !== noteId);
    await saveJson(STORAGE_KEYS.TRAVEL_NOTES, updated);
    return updated;
  }
);

const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateJournal.fulfilled, (state, action) => {
        state.notes = action.payload.map((note) => ({
          ...note,
          photoUris: note.photoUris.filter((uri) => !uri.startsWith('blob:')),
        }));
        state.hydrated = true;
      })
      .addCase(upsertTravelNote.fulfilled, (state, action) => {
        state.notes = action.payload;
      })
      .addCase(deleteTravelNote.fulfilled, (state, action) => {
        state.notes = action.payload;
      });
  },
});

export default journalSlice.reducer;