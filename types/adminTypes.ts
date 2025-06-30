import { UserState } from "./types"

export interface AdminDashboardState {
    avgRating: number,
    totalSimulations: number,
    successRate: number,
    // activeUser: UserState[];
}

export interface AdminState extends UserState {
    dashboard?: AdminDashboardState,
    isLoading: boolean;
    error?: string | null;
}