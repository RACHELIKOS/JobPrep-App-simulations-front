import { createSlice, PayloadAction } from "@reduxjs/toolkit"

import { CategoriesState } from "@/types/categoriesType"

const initialState: CategoriesState = {
    categories: []
};

const CategoriesSlice = createSlice({
    name: "categoriesSlice",
    initialState,
    reducers: {
        getAllCategories: (state, action: PayloadAction<{_id: string; name: string}[]>) =>{
            state.categories = action.payload;
        }
    }
});

export const {getAllCategories} = CategoriesSlice.actions;
export default CategoriesSlice.reducer;