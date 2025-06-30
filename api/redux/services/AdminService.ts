import axios, { AxiosError } from "axios";

import { AdminDashboardState } from "@/types/adminTypes";

// const baseUrl = 'http://localhost:4000/api/admin';
const baseUrl = 'http://10.0.2.2:4000/api/admin'; 

export const GetAdminDashboardById = async (id: string): Promise<AdminDashboardState | undefined> => {
    try {
        const response = await axios.get<AdminDashboardState>(`${baseUrl}/adminStats`);
        console.log(response.data);
        return response.data;
    } catch (error) {
        if (error instanceof AxiosError)
            console.log(error.response?.data);
        else
            console.log(error);
        return undefined;
    }
}