import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface InventoryList {
  id: string;
  name: string;
  items: Record<string, any>[];
  createdAt: string;
}

export interface ListsState {
  lists: InventoryList[];
}

const savedLists = localStorage.getItem("listsState");
const initialState: ListsState = savedLists
  ? JSON.parse(savedLists)
  : { lists: [] };

const saveToLocalStorage = (state: ListsState) =>
  localStorage.setItem("listsState", JSON.stringify(state));

const listsSlice = createSlice({
  name: "lists",
  initialState,
  reducers: {
    createList: (
      state,
      action: PayloadAction<{ name: string; items?: Record<string, any>[] }>
    ) => {
      const newList: InventoryList = {
        id: crypto.randomUUID(),
        name: action.payload.name,
        items: action.payload.items || [],
        createdAt: new Date().toISOString(),
      };
      state.lists.push(newList);
      saveToLocalStorage(state);
    },
    deleteList: (state, action: PayloadAction<string>) => {
      state.lists = state.lists.filter((l) => l.id !== action.payload);
      saveToLocalStorage(state);
    },
    addListItem: (
      state,
      action: PayloadAction<{ listId: string; item: Record<string, any> }>
    ) => {
      const list = state.lists.find((l) => l.id === action.payload.listId);
      if (list) {
        list.items.push(action.payload.item);
        saveToLocalStorage(state);
      }
    },
    updateListItem: (
      state,
      action: PayloadAction<{
        listId: string;
        itemIndex: number;
        updatedItem: Record<string, any>;
      }>
    ) => {
      const list = state.lists.find((l) => l.id === action.payload.listId);
      if (list && list.items[action.payload.itemIndex]) {
        list.items[action.payload.itemIndex] = action.payload.updatedItem;
        saveToLocalStorage(state);
      }
    },
    deleteListItem: (
      state,
      action: PayloadAction<{ listId: string; itemIndex: number }>
    ) => {
      const list = state.lists.find((l) => l.id === action.payload.listId);
      if (list) {
        list.items.splice(action.payload.itemIndex, 1);
        saveToLocalStorage(state);
      }
    },
    changeListName: (
      state,
      action: PayloadAction<{ listId: string; newName: string }>
    ) => {
      const list = state.lists.find((l) => l.id === action.payload.listId);
      if (list) {
        list.name = action.payload.newName;
        saveToLocalStorage(state);
      }
    },
  },
});

export const {
  createList,
  deleteList,
  addListItem,
  updateListItem,
  deleteListItem,
  changeListName,
} = listsSlice.actions;

export default listsSlice.reducer;
