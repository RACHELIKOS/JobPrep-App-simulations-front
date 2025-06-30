import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";


import { Rating } from '../../../app/models/RatingsModel'; // ייבוא הממשק Rating שלך
import { baseUrl } from "../../../app/Key";

// משיכת נתונים מה-API
export const fetchRating = createAsyncThunk<Rating[]>("Rating/fetchRating", async () => {
    const response = await fetch(`${baseUrl}/Rating`); // ודאי שה-API שלך מוגדר נכון

    if (!response.ok) {
        throw new Error("Network response was not ok");
    }

    const data = await response.json();
    console.log("Fetched data:", data);

    return data as Rating[];
});

// טיפוס למצב ההתחלתי של ה-Slice
interface RatingState {
    arr: Rating[];
    selectedRating: Rating | null;
    isSearchOpen: boolean;
}

const initialState: RatingState = {
    arr: [],
    selectedRating: null,
    isSearchOpen: false
};

const RatingSlice = createSlice({
    name: "Rating",
    initialState,
    reducers: {
        add: (state, action: PayloadAction<Rating>) => {
            const copy: Rating = { ...action.payload, _id: (state.arr.length > 0 ? String(Number(state.arr[state.arr.length - 1]._id) + 1) : "1") };
            state.arr.push(copy);
            alert("Rating added successfully!");
        },
        // remove: (state, action: PayloadAction<string>) => {
        //     state.arr = state.arr.filter(item => item._id !== action.payload);
        //     alert("Rating removed successfully!");
        // },
        // selectedRating: (state, action: PayloadAction<Rating | null>) => {
        //     state.selectedRating = action.payload;
        // },
        // setSearchMode: (state, action: PayloadAction<boolean>) => {
        //     state.isSearchOpen = action.payload;
        // },
    },
    extraReducers: (builder) => {
        builder.addCase(fetchRating.fulfilled, (state, action) => {
            console.log("Fetched data in Redux:", action.payload);
            state.arr = action.payload;
        });
    }
});

export const { add} = RatingSlice.actions;
export default RatingSlice.reducer;
