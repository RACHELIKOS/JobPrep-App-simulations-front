import axios, { AxiosError, AxiosResponse } from 'axios';
import { ApiResponse, ErrorResponse, ExpertAvailability, Simulation, SimulationPayload, BookSimulationResponse } from '../../../types/createSimulationTypas';
import {baseUrl} from '../../../app/Key'

export const fetchExpertSimulations = async (expertId: string): Promise<Simulation[]> => {
  try {
    const response = await axios.get<ApiResponse>(
      `${baseUrl}simulation/getExpertSimulations/${expertId}`
    );
    return response.data.simulations;
  } catch (err) {
    const axiosError = err as AxiosError<ErrorResponse>;
    throw new Error(axiosError.response?.data.message || 'Failed to fetch simulations');
  }
};
export const fetchExpertAvailability = async (expertId: string, token: string): Promise<AxiosResponse<ExpertAvailability>> => {
  return axios.get(`${baseUrl}expert/availability/${expertId}`, {
    headers: {
      authorization: `Bearer ${token}`,
    },
  });
};
// export const fetchExpertAvailability = async (expertId: string, token: string): Promise<ExpertAvailability[]> => {
//   try {
//     const response = await axios.get<ExpertAvailability[]>(`http://localhost:4000/api/expert/availability/${expertId}`, {
//       headers: { Authorization: `Bearer ${token}` },
//     });
//     const startOfTodayForFilter = new Date();
//     startOfTodayForFilter.setHours(0, 0, 0, 0);
//     return response.data
//       .map(rawItem => ({
//         ...rawItem,
//         date: new Date(rawItem.date),
//       }))
//       .filter(processedItem => {
//         if (isNaN(processedItem.date.getTime())) {
//           console.warn(`Invalid date string received from API: ${rawItem.date}`);
//           return false;
//         }
//         return processedItem.date.getTime() >= startOfTodayForFilter.getTime();
//       });
//   } catch (err) {
//     const axiosError = err as AxiosError<ErrorResponse>;
//     throw new Error(axiosError.response?.data.message || 'Failed to fetch availability');
//   }
// };

// export const bookSimulation = async (payload: SimulationPayload, token: string): Promise<BookSimulationResponse> => {
//   try {
//     const response = await axios.post<BookSimulationResponse>(
//       'http://localhost:4000/api/orderedSimulation',
//       payload,
//       { headers: { Authorization: `Bearer ${token}` } }
//     );
//     console.log(response.data);

//     return response.data;
//   } catch (err) {
//     const axiosError = err as AxiosError<ErrorResponse>;
//     throw new Error(axiosError.response?.data.message || 'Failed to book simulation');
//   }
// };

export const bookSimulation = async (data: SimulationPayload, token: string): Promise<AxiosResponse> => {
    return axios.post(`${baseUrl}orderedSimulation`,
        data, {
        headers: {
            authorization: `Bearer ${token}`,
        },
    });
};