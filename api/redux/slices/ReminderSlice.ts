import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { SimulationReminder } from '../../../app/models/ReminderModel'; // ודא שהנתיב למודל נכון
import { baseUrl } from "../../../app/Key"; // ודא שהנתיב לקובץ המפתחות נכון

// פעולה אסינכרונית לשליפת תזכורת סימולציה עבור משתמש
export const fetchUpcomingSimulationReminder = createAsyncThunk<SimulationReminder, { userId: string; token: string }>(
  "reminder/fetchUpcoming",
  async ({ userId, token }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${baseUrl}/users/${userId}/upcoming-simulation-reminder`, {
        headers: {
          authorization: token,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.message || "שגיאה בשליפת התזכורת");
      }

      const data: SimulationReminder = await response.json();
      console.log("Fetched reminder data:", data);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || "שגיאה לא צפויה בשליפת התזכורת");
    }
  }
);

// טיפוס למצב ההתחלתי של ה-Slice
interface ReminderState {
  reminder: SimulationReminder | null;
  loading: 'idle' | 'pending' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: ReminderState = {
  reminder: null,
  loading: 'idle',
  error: null,
};

const ReminderSlice = createSlice({
  name: "reminder",
  initialState,
  reducers: {
    clearReminder: (state) => {
      state.reminder = null;
      state.loading = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUpcomingSimulationReminder.pending, (state) => {
        state.loading = 'pending';
        state.error = null;
      })
      .addCase(fetchUpcomingSimulationReminder.fulfilled, (state, action: PayloadAction<SimulationReminder>) => {
        state.loading = 'succeeded';
        state.reminder = action.payload;
      })
      .addCase(fetchUpcomingSimulationReminder.rejected, (state, action) => {
        state.loading = 'failed';
        state.error = action.payload as string || "שגיאה בשליפת התזכורת";
      });
  },
});

export const { clearReminder } = ReminderSlice.actions;
export default ReminderSlice.reducer;

// סלקטורים (Selectors) כדי לגשת למצב בקלות מהרכיבים
export const selectReminder = (state: { reminder: ReminderState }) => state.reminder.reminder;
export const selectReminderLoading = (state: { reminder: ReminderState }) => state.reminder.loading;
export const selectReminderError = (state: { reminder: ReminderState }) => state.reminder.error;