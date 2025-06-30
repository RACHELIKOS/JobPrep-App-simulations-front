import axios, { isCancel, AxiosError, Axios } from "axios";

import { OrderedSimulation } from "@/types/orderedSimulationType";


// const baseUrl = 'http://localhost:4000/api/orderedSimulation';
const baseUrl = 'http://10.0.2.2:4000/api/orderedSimulation';

const logAxiosError = (error: unknown) => {
    if (error instanceof AxiosError) {
        console.log(error.response?.data || error.message);
    } else {
        console.error(error)
    }
};

export const GetOrderedSimulationsByExpertId = async (expertId: string): Promise<OrderedSimulation[] | undefined> => {
    try {
        const response = await axios.get<OrderedSimulation[]>(`${baseUrl}/${expertId}`);
        console.log(response.data);
        return response.data;
    } catch (error) {
        logAxiosError(error);
        return undefined
    }
};

export const GetOrderedSimulationsByUsertId = async (id: string, token?: string): Promise<OrderedSimulation[] | undefined> => {
    try {
        const response = await axios.get(
            `${baseUrl}/getSimulationHistory/${id}`,
            {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            }
        );
        if (response.data && Array.isArray(response.data)) {
            return response.data;
        }
        if (response.data && Array.isArray(response.data.simulationHistory)) {
            return response.data.simulationHistory;
        }
        return undefined;
    } catch (error) {
        logAxiosError(error);
        return undefined;
    }
};

export const DeleteOrderedSimulation = async (simulationId: string): Promise<OrderedSimulation | undefined> => {
    try {
        const response = await axios.delete<OrderedSimulation>(`${baseUrl}/${simulationId}`);
        return response.data;
    } catch (error) {
        logAxiosError(error);
        return undefined;
    }
}

export const cancelOrderedSimulation = async (simulationId: string, canceledBy: string, token: string): Promise<OrderedSimulation | undefined> => {
    try {
        const response = await axios.patch(
            `${baseUrl}/${simulationId}/cancel`,
            { canceledBy },
            token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
        );
        return response.data?.simulation;
    } catch (error) {
        logAxiosError(error);
        return undefined;
    }
}