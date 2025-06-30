import axios, { AxiosError } from 'axios';
import { Simulation } from '@/types/createSimulationTypas';

interface ServerErrorResponseData {
  message: string;
}

interface ErrorState {
  message: string;
  statusCode?: number; // קוד סטטוס HTTP, כמו 404 או 500
}

function isAxiosError(error: unknown): error is AxiosError {
  return (error as AxiosError).isAxiosError !== undefined;
}

const BASE_URL = 'http://10.0.2.2:4000/api/simulation';
// const BASE_URL = 'http://localhost:4000/api/simulation'; 

const simulationService = {
  getAllSimulations: async (): Promise<Simulation[]> => {
    try {
      console.log('Attempting to fetch all simulations from:', `${BASE_URL}/getAllSimulations`);
      const response = await axios.get<{ simulations: Simulation[] }>(`${BASE_URL}/getAllSimulations`);
      console.log('Successfully fetched all simulations. Response data structure:', response.data);
      return response.data.simulations;
    } catch (error: unknown) {
      console.error('Failed to fetch all simulations. Raw error:', error);
      if (isAxiosError(error) && error.response) {
        const errorData = error.response.data as ServerErrorResponseData;
        console.error('Axios error response details:', {
          status: error.response.status,
          data: errorData,
        });
        throw {
          message: errorData.message || 'שגיאה כללית בשליפת הסימולציות',
          statusCode: error.response.status,
        } as ErrorState;
      }
      throw {
        message: String((error as Error).message) || 'שגיאה לא ידועה בשליפת סימולציות',
      } as ErrorState;
    }
  },

  getExpertSimulations: async (expertId: string): Promise<Simulation[]> => {
    try {
      console.log('Attempting to fetch expert simulations for ID:', expertId, 'from:', `${BASE_URL}/getExpertSimulations/${expertId}`);
      const response = await axios.get<{ simulations: Simulation[] }>(`${BASE_URL}/getExpertSimulations/${expertId}`);
      console.log('Successfully fetched expert simulations. Response data structure:', response.data);
      return response.data.simulations;
    } catch (error: unknown) {
      console.error('Failed to fetch expert simulations. Raw error:', error);
      if (isAxiosError(error) && error.response) {
        const errorData = error.response.data as ServerErrorResponseData;
        console.error('Axios error response details:', {
          status: error.response.status,
          data: errorData,
        });
        throw {
          message: errorData.message || 'שגיאה כללית בשליפת הסימולציות למומחה',
          statusCode: error.response.status,
        } as ErrorState;
      }
      throw {
        message: String((error as Error).message) || 'שגיאה לא ידועה בשליפת סימולציות למומחה',
      } as ErrorState;
    }
  },

  createNewSimulation: async (simulationData: {
    expertId: string;
    professionalField: string;
    pricing: {
      30: number;
      45: number;
      60: number;
    };
  }) => {
    const response = await fetch(`${BASE_URL}`, {
      method: 'POST',
      headers: {
        "Content-Type": "Application/json",
      },
      body: JSON.stringify(simulationData),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create simulation: ${errorText}`);
    }
    const createdSimulation = await response.json();
    console.log("✅ Simulation successfully created:", createdSimulation);
    return createdSimulation;
  }
};

export default simulationService;