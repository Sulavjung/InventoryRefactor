import { configureStore } from "@reduxjs/toolkit";
import exampleReducer from "@/store/slices/exampleSlices";
import settingReducer from "@/store/slices/settingSlice";
import listsReducer from "@/store/slices/listsSlice";
import { saveState } from "@/utils/localStorage";

const store = configureStore({
  reducer: {
    settings: settingReducer,
    lists: listsReducer,
  },
});

store.subscribe(() => {
  saveState("settings", store.getState().settings);
});

export default store;
export type RootState = ReturnType<typeof store.getState>;
