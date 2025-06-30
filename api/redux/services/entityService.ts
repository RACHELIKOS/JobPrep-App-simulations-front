import axios from 'axios';
import { baseUrl } from "../../../app/Key";

export const requestPasswordReset = async (email: string): Promise<any> => {
    try {
        const response = await axios.post(`${baseUrl}entity/password-reset`, { email });
        return response.data;
    } catch (error: any) {
        throw error.response?.data || new Error(error.message);
    }
};

export const resetPasswordByToken = async (password: string, token: string): Promise<any> => {
    try {
        const response = await axios.patch(`${baseUrl}entity/password-reset?token=${token}`, { password });
        return response.data;
    } catch (error: any) {
        
        throw error.response?.data || new Error(error.message);
    }
};
