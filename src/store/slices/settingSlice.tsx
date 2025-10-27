//Settings will have the uploaded data of the inventory and columns name that should be persisted on the new inventory creation for each new lists.
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface SettingsState {
  uploadedData: Record<string, any>[];
  persistentColumns: string[];
  identifierColumn: string | null;
}

const savedSettings = localStorage.getItem("settingsState");
const initialState: SettingsState = savedSettings
  ? JSON.parse(savedSettings)
  : {
      uploadedData: [],
      persistentColumns: [],
      identifierColumn: null,
    };

const saveToLocalStorage = (state: SettingsState) =>
  localStorage.setItem("settingsState", JSON.stringify(state));

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setUploadedData: (state, action: PayloadAction<Record<string, any>[]>) => {
      state.uploadedData = action.payload;
      saveToLocalStorage(state);
    },
    addPersistentColumn: (state, action: PayloadAction<string>) => {
      if (!state.persistentColumns.includes(action.payload)) {
        state.persistentColumns.push(action.payload);
        saveToLocalStorage(state);
      }
    },
    removePersistentColumn: (state, action: PayloadAction<string>) => {
      state.persistentColumns = state.persistentColumns.filter(
        (col) => col !== action.payload
      );
      saveToLocalStorage(state);
    },
    setIdentifierColumn: (state, action: PayloadAction<string>) => {
      state.identifierColumn = action.payload;
      saveToLocalStorage(state);
    },
    clearSettings: (state) => {
      state.uploadedData = [];
      state.persistentColumns = [];
      state.identifierColumn = null;
      localStorage.removeItem("settingsState");
    },
  },
});

export const {
  setUploadedData,
  addPersistentColumn,
  removePersistentColumn,
  setIdentifierColumn,
  clearSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;
