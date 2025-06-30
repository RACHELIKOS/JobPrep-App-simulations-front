import axios, { AxiosError } from 'axios';

const baseUrl = 'http://10.0.2.2:4000/api/simulation';



export interface Simulation {
  _id: string;
  expertId: string;
  professionalField: { _id: string; name: string };
}

export const getSimulationsByExpertId = async (expertId: string): Promise<Simulation[]> => {
  try {
    const response = await axios.get(`${baseUrl}/getExpertSimulations/${expertId}`);
    return response.data.simulations;
  } catch (error) {
    if (error instanceof AxiosError) {
      console.log(error.response?.data);
    } else {
      console.log(error);
    }
    return [];
  }
};