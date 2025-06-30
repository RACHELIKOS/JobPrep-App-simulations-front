import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ExpertDashboardState } from "@/types/types";

export interface ExpertDashboardSliceState{
    expertDashboard: ExpertDashboardState | null;
}

const initialState: ExpertDashboardSliceState ={
    expertDashboard: null,
}

const expertDashboardSlice = createSlice({
    name: 'expertDashboardSlice',
    initialState,
    reducers: {
        setExpertDashboard: (state, action: PayloadAction<ExpertDashboardState>) =>{
            state.expertDashboard = action.payload;
        },
    }
})

export const {setExpertDashboard} = expertDashboardSlice.actions;
export default expertDashboardSlice.reducer;