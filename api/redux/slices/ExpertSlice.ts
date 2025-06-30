import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { Expert, ExpertAutoMessages } from "@/types/types";
import { OrderedSimulation } from "@/types/orderedSimulationType";

// Thunk אסינכרוני למשיכת נתונים מה-API
export const fetchExpert = createAsyncThunk<
  Expert[], // טיפוס הנתונים המוחזר בהצלחה
  void,     // טיפוס הארגומנטים המועברים ל-thunk (void אם אין)
  { rejectValue: string } // טיפוס הערך המוחזר במקרה של rejectWithValue
>(
  "expert/fetchExpert",
  async (_, { rejectWithValue }) => {
    try {
      console.log("fetchExpert thunk: Attempting to fetch from API...");
      const response = await fetch("http://10.0.2.2:4000/api/expert");
      if (!response.ok) {
        const errorText = await response.text();
        console.error("fetchExpert thunk: Network response was not ok.", response.status, errorText);
        return rejectWithValue(`Error ${response.status}: ${errorText || "Failed to fetch experts"}`);
      }

      const data = await response.json();
      console.log("fetchExpert thunk: Data received from API:", data);

      const expertsData: Expert[] = data.expert || data || [];

      if (!Array.isArray(expertsData)) {
        console.error("fetchExpert thunk: Expected an array of experts, but received:", expertsData);
        return rejectWithValue("Data format error: Expected an array of experts.");
      }

      await AsyncStorage.setItem("expertData", JSON.stringify(expertsData));
      console.log("fetchExpert thunk: Experts data saved to AsyncStorage.");
      return expertsData;
    } catch (error: any) {
      console.error("fetchExpert thunk: Error during fetch operation:", error);
      return rejectWithValue(error.message || "An unknown error occurred while fetching experts");
    }
  }
);

// הגדרת ה-state של ה-slice
interface ExpertState {
  arr: Expert[];
  selectedExpert: Expert | null;
  loading: boolean;
  error: string | null;
}

const initialState: ExpertState = {
  arr: [],
  selectedExpert: null,
  loading: false,
  error: null,
};

const ExpertSlice = createSlice({
  name: "expert",
  initialState,
  reducers: {
    add: (state, action: PayloadAction<Expert>) => {
      state.arr.push(action.payload);
      AsyncStorage.setItem("expertData", JSON.stringify(state.arr));
    },
    remove: (state, action: PayloadAction<number | string>) => {
      state.arr = state.arr.filter(item => item._id !== action.payload);
      AsyncStorage.setItem("expertData", JSON.stringify(state.arr));
    },
    setSelectedExpert: (state, action: PayloadAction<Expert | null>) => {
      state.selectedExpert = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateAutoMessage: (
      state,
      action: PayloadAction<{
        expertId: string;
        autoMessages: ExpertAutoMessages;
      }>
    ) => {
      const { expertId, autoMessages } = action.payload;
      const expert = state.arr.find((exp) => exp._id === expertId);
      if (expert) {
        expert.autoMessage = autoMessages;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpert.pending, (state) => {
        state.loading = true;
        state.error = null;
        console.log("Redux extraReducers: fetchExpert.pending");
      })
      .addCase(fetchExpert.fulfilled, (state, action: PayloadAction<Expert[]>) => {
        state.loading = false;
        state.arr = action.payload;
        state.error = null;
        console.log("Redux extraReducers: fetchExpert.fulfilled, state.arr size:", action.payload.length);
      })
      .addCase(fetchExpert.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch experts due to an unknown error";
        console.error("Redux extraReducers: fetchExpert.rejected, error:", action.payload);
      });
  }
});

export const { add, remove, setSelectedExpert, clearError, updateAutoMessage } = ExpertSlice.actions;
export default ExpertSlice.reducer;