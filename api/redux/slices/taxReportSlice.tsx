
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as FileSystem from 'expo-file-system'; // ייבוא FileSystem כדי למחוק קבצים זמניים
import { FetchedTaxReportFile, fetchExpertMonthlyTaxReport } from '../services/ExpertReportServr';


// הגדרת טיפוסים
interface TaxReportsState {
    currentReport: FetchedTaxReportFile | null; // נשמור רק את הדוח הנוכחי
    isLoading: boolean;
    error: string | null;
}

// מצב התחלתי
const initialState: TaxReportsState = {
    currentReport: null,
    isLoading: false,
    error: null,
};

// יצירת Async Thunk לטעינת דוח מס חודשי
export const fetchAndDisplayMonthlyTaxReport = createAsyncThunk(
    'taxReports/fetchAndDisplayMonthlyTaxReport',
    async ({ expertId, month, year ,token}: { expertId: string; month: number; year: number;token:string }, { rejectWithValue, getState }) => {
        const state = getState() as { taxReports: TaxReportsState }; // גישה למצב הנוכחי

        // נמחק את הקובץ הקודם אם קיים לפני טעינה חדשה
        if (state.taxReports.currentReport && state.taxReports.currentReport.uri.startsWith('file://')) {
            try {
                // remove "file://" prefix for FileSystem operations
                await FileSystem.deleteAsync(state.taxReports.currentReport.uri.replace('file://', ''), { idempotent: true });
                console.log('Successfully deleted previous PDF file.');
            } catch (e) {
                console.warn('Failed to delete previous PDF file:', e);
                // לא נזרוק שגיאה מכאן, שכן זה לא אמור לעצור את הטעינה החדשה
            }
        }

        try {
            const report = await fetchExpertMonthlyTaxReport(expertId, { month, year },token);
            return report;
        } catch (error: any) {
            console.error('Error in thunk fetching tax report:', error.message);
            // אם זו שגיאת HTTP כמו 404, תהיה הודעה ספציפית
            return rejectWithValue(error.message || 'Failed to fetch tax report');
        }
    }
);

// יצירת ה-Slice
const taxReportsSlice = createSlice({
    name: 'taxReports',
    initialState,
    reducers: {
        // רדיוסר לניקוי הדוח הנוכחי
        clearCurrentReport: (state) => {
            if (state.currentReport && state.currentReport.uri.startsWith('file://')) {
                // נקה את הקובץ הפיזי כשמנקים את הדיווח מהסטייט
                try {
                    // remove "file://" prefix for FileSystem operations
                    FileSystem.deleteAsync(state.currentReport.uri.replace('file://', ''), { idempotent: true });
                    console.log('Successfully deleted current PDF file on clear.');
                } catch (e) {
                    console.warn('Failed to delete PDF file on clear:', e);
                }
            }
            state.currentReport = null;
            state.isLoading = false;
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAndDisplayMonthlyTaxReport.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchAndDisplayMonthlyTaxReport.fulfilled, (state, action: PayloadAction<FetchedTaxReportFile>) => {
                state.isLoading = false;
                state.currentReport = action.payload; // שומרים את הדוח היחיד
            })
            .addCase(fetchAndDisplayMonthlyTaxReport.rejected, (state, action) => {
                state.isLoading = false;
                state.error = (action.payload as string) || 'Failed to fetch tax report';
                state.currentReport = null; // במקרה של כישלון, אין URI להציג
            });
    },
});

export const { clearCurrentReport } = taxReportsSlice.actions;

export default taxReportsSlice.reducer;
