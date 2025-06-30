import axios, { AxiosResponse } from "axios";


import { baseUrl } from "../../../app/Key";
import { ExpertAvailability, SimulationPayload } from '../../../types/types'

export const add = async (data: SimulationPayload, token: string): Promise<AxiosResponse<ExpertAvailability>> => {
    return axios.post(`${baseUrl}orderedSimulation`,
        data, {
        headers: {
            authorization: `Bearer ${token}`,
        },
    });
};

export const getById = async (id: string, token: string): Promise<AxiosResponse<ExpertAvailability>> => {
    return axios.get(`${baseUrl}expert/availability/${id}`, {
        headers: {
            authorization: `Bearer ${token}`,
        },
    });
};




// export const getById = async (
//   id: string,
//   token: string
// ): Promise<AxiosResponse<ExpertAvailability>> => {
//   try {
//     return await axios.get(`${baseUrl}expert/availability/${id}`, {
//       headers: {
//         authorization: `Bearer ${token}`, // Adjust if your backend expects a different format
//       },
//     });
//   } catch (error) {
//     throw new Error('Failed to fetch expert availability');
//   }
// };