import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { AdminDashboardState, AdminState } from "@/types/adminTypes";

export interface AdminSliceState {
    adminSliceState: AdminState | null;
}


const initialState: AdminSliceState = {
    adminSliceState: null,
}

const adminSlice = createSlice({
    name: 'adminSlice',
    initialState,
    reducers: {
        setAdmin: (state, action: PayloadAction<AdminState>) => {
            state.adminSliceState = action.payload;
        },

        setAdminDashboard: (state, action: PayloadAction<AdminDashboardState>) => {
            if (state.adminSliceState) {
                state.adminSliceState.dashboard = action.payload;
            }
        },

    }
})

export const { setAdminDashboard, setAdmin } = adminSlice.actions;
export default adminSlice.reducer;
