import axios, { AxiosResponse } from "axios";

import { baseUrl } from "../../../app/Key";
import { UpdateProfileData } from "../../../types/types"


export const updateProfile = async (values: UpdateProfileData, token: string): Promise<AxiosResponse> => {
    return axios.put(`${baseUrl}user/${values._id}`,
        values,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            }

        }
    );

}