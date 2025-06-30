import axios, { AxiosError } from 'axios'

import { UserState } from '@/types/types'

const baseUrl = 'http://10.0.2.2:4000/api/user';


export const GetUserById = async (userId: string): Promise<UserState | undefined> => {
    try {
        const response = await axios.get<UserState>(`${baseUrl}/${userId}`);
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