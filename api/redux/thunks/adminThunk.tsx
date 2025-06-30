import { AppDispatch } from "@/api/store";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { GetAdminDashboardById } from "../services/AdminService";
import { setAdminDashboard, setAdmin } from "../slices/AdminSlice";
import { AdminDashboardState } from "@/types/adminTypes";

export const loadAdminDashboardFromLocalStorage = (adminId: string) => async (dispatch: AppDispatch) => {
    try {
        const dashboard = await GetAdminDashboardById(adminId);
        if (dashboard) {
            dispatch(setAdmin({
                userId: adminId,
                userFirstName: "John",
                userLastName: "Doe",
                userEmail: "john@example.com",
                userPhoneNumber: "1234567890",
                role: "admin",
                isLoading: false,
                error: null,
                dashboard: dashboard,
            }));
            dispatch(setAdminDashboard(dashboard));
            await AsyncStorage.setItem(`adminDashboard-${adminId}`, JSON.stringify(dashboard));
        }
    } catch (error) {
        console.log('Failed to load admin dashboard from loacal storage', error)
    }
};