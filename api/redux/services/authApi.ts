import axios from 'axios';

import { AuthResponse, LoginRequest, User, Expert } from '../../../types/types';
import { baseUrl } from "../../../app/Key";

interface OAuthPayload {
    credential: string;
}

export const loginUser = async (data: LoginRequest): Promise<AuthResponse> => {
    try {
        const response = await axios.post(`${baseUrl}auth/login`, data);
        return response.data;
    } catch (error: any) {
        throw error.response?.data || new Error(error.message);
    }
};

// פונקציית הרישום יכולה לקבל כעת את שני סוגי ה-payload
export const registerUser = async (data: User | Expert): Promise<AuthResponse> => {
    try {
        let response;
        // בדיקה לפי קיומו של firstName או userName
        // (בהנחה ש-RegisterRequest יכיל userName ו-ExpertSignupRequest יכיל firstName)
        if ('firstName' in data) { // אם ה-payload מכיל firstName, זהו מומחה
            const expertData = data as Expert;
            response = await axios.post(`${baseUrl}expert/signup`, expertData);
        } else { // אחרת, זהו משתמש רגיל או אדמין
            const userData = data as User;
            response = await axios.post(`${baseUrl}auth/register`, userData);
        }
        return response.data;
    } catch (error: any) {
        throw error.response?.data || new Error(error.message);
    }
};

export const oauthLogin = async (data: OAuthPayload): Promise<AuthResponse> => {
    try {
        const response = await axios.post(`${baseUrl}auth/oauth`, data);
        return response.data;
    } catch (error: any) {
        throw error.response?.data || new Error(error.message);
    }
};