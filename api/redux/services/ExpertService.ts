import axios, { AxiosError } from 'axios'

import { OrderedSimulation } from '@/types/orderedSimulationType';
import { ExpertAutoMessages, Expert } from '@/types/types';


// const baseUrl = 'http://localhost:4000/api/expert';
const baseUrl = 'http://10.0.2.2:4000/api/expert';


const logAxiosError = (error: unknown) => {
    if (error instanceof AxiosError) {
        console.log(error.response?.data || error.message);
    } else {
        console.error(error)
    }
};


export const GetExpertOrderedSimulationsForApproval = async (id: string, token: string): Promise<OrderedSimulation[] | undefined> => {
    try {
        const response = await axios.get<OrderedSimulation[]>(`${baseUrl}/getScheduledSimulations/${id}`,
            token ? { headers: { Authorization: `Bearer ${token}` } } : undefined

        );
        console.log(response.data);
        return response.data;
    } catch (error) {
        logAxiosError(error);
        return undefined
    }
}
interface ExpertName {
    name: string;
}
export const GetExpertNameById = async (id: string): Promise<ExpertName | undefined> => {
    try {
        const response = await axios.get<any>(`${baseUrl}/${id}`);
        const expert = response.data;
        if (expert.firstName && expert.lastName) {
            return { name: `${expert.firstName} ${expert.lastName}` };
        }
        if (expert.firstName || expert.lastName) {
            return { name: expert.firstName || expert.lastName };
        }
        return { name: id };
    } catch (error) {
        if (error instanceof AxiosError)
            console.log(error.response?.data);
        else
            console.log(error);
        return undefined;
    }
}


interface ExpertAppointmentHistory {
    date: string;
    appointments: string[];
}
export const GetExpertAppointmentHistoryById = async (id: string): Promise<ExpertAppointmentHistory | undefined> => {
    try {
        const response = await axios.get<ExpertAppointmentHistory>(`${baseUrl}/${id}/appointments`)
        console.log(response.data);
        return response.data
    } catch (error) {
        if (error instanceof AxiosError)
            console.log(error.response?.data);
        else
            console.log(error);
        return undefined;
    }
}



interface ExpertCategories {
    id: string
}
export const GetExpertCategoriesByExpertId = async (id: string): Promise<ExpertCategories | undefined> => {
    try {
        const response = await axios.get<ExpertCategories>(`${baseUrl}/${id}/categories`);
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


interface ExpertAvailability {
    date: string;
    availableHours: string[];
}
export const GetExpertAvailabilityByExpertId = async (id: string): Promise<ExpertAvailability[] | undefined> => {
    try {
        const response = await axios.get<ExpertAvailability[]>(`${baseUrl}/availability/${id}`);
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

export const AddExpertAvailabilityByIdAndDate = async (id: string, availability: ExpertAvailability[]) => {
    try {
        const configurationObject = {
            method: "post",
            url: `${baseUrl}/${id}/availability`,
            data: { availability },
            headers: {
                'Content-Type': 'application/json',
            },
        };
        const response = await axios(configurationObject);
        console.log(response.data)
        return response.data;
    } catch (error) {
        console.log(error);
    }
}

interface WeeklyAvailabilityServerFormat {
    dayOfWeek: string; // 'Monday'
    availableHours: string[]; // ['09:00 - 12:00']
}

export const updateWeeklyAvailability = async (
    id: string,
    weeklyAvailability: WeeklyAvailabilityServerFormat[]
) => {
    try {
        const response = await axios.put(`${baseUrl}/${id}/weekly-availability`, {
            weeklyAvailability,
        });
        return response.data;
    } catch (error) {
        console.error("Failed to update weekly availability:", error);
        throw error;
    }
};


interface MonthlyIncome {
    [month: string]: number;
}

interface ExpertDashboard {
    avgRating: number,
    simulations: OrderedSimulation[],
    currentIncome: MonthlyIncome,
    //there's more to it...
}

export const GetMonthlyIncommingWithMonthsLimit = async (id: string, limitInMonths: string, limitInDays?: string): Promise<MonthlyIncome | undefined> => {
    try {
        const response = await axios.get<MonthlyIncome>(`${baseUrl}/${id}/dashboard`, { params: { days: limitInDays, months: limitInMonths }, });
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

export const GetRecentSimulationsWithDaysLimit = async (id: string, limitInDays: string, limitInMonths?: string): Promise<OrderedSimulation | undefined> => {
    try {
        const response = await axios.get<OrderedSimulation>(`${baseUrl}/${id}/dashboard/`, { params: { days: limitInDays, months: limitInMonths }, });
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

export const GetExpertDashboardById = async (id: string, limitInDays: string = '7', limitInMonths: string = '6'): Promise<ExpertDashboard | undefined> => {
    try {
        const response = await axios.get<ExpertDashboard>(`${baseUrl}/${id}/dashbord`, { params: { days: limitInDays, months: limitInMonths }, });
        console.log(response.data);
        console.log("data fetched!!")
        return response.data;
    } catch (error) {
        if (error instanceof AxiosError)
            console.log(error.response?.data);
        else
            console.log(error);
        return undefined;
    }
}



////עדכון הודעות אוטומטיות של מומחה
export const UpdateExpertAutoMessageEntry = async (
    expertId: string,
    type: "noAvailability" | "beforeSimulation" | "technicalUpdate",
    entry: { message?: string; enabled: boolean }
) => {
    try {
        const response = await axios.patch(`${baseUrl}/${expertId}/auto-message`, {
            type,
            enabled: entry.enabled,
            message: entry.message, // may be optional if disabling
        });
        console.log("Updated autoMessage:", response.data);
        return response.data;
    } catch (error) {
        if (error instanceof AxiosError)
            console.log(error.response?.data);
        else
            console.log(error);
        return undefined;
    }
};

// אישור סימולציה על ידי מומחה
export const approveSimulationRequest = async (simulationId: string, expertId: string, token: string) => {
    try {
        const response = await axios.patch(`${baseUrl}/approveSimulation/${simulationId}`, { approvedBy: expertId },
            token ? { headers: { Authorization: `Bearer ${token}` } } : undefined

        );
        console.log('Simulation approved:', response.data);
        return response.data;
    } catch (error) {
        logAxiosError(error);
        return undefined;
    }
}

/////קבלת הודעות אוטומטיות של מומחה
export const GetExpertAutoMessagesById = async (id: string): Promise<ExpertAutoMessages | undefined> => {
    try {
        const response = await axios.get<ExpertAutoMessages>(`${baseUrl}/${id}/auto-message`);
        console.log(response.data);
        console.log("Expert's data fetched");
        return response.data;
    } catch (error) {
        if (error instanceof AxiosError)
            console.log(error.response?.data);
        else
            console.log(error);
        return undefined;
    }
}

export const GetExpertById = async (id: string): Promise<Expert | undefined> => {
    try {
        const response = await axios.get<Expert>(`${baseUrl}/${id}`);
        return response.data;
    } catch (error) {
        if (error instanceof AxiosError)
            console.log(error.response?.data);
        else
            console.log(error);
        return undefined;
    }
};













// import axios, { AxiosError } from 'axios'

// import { OrderedSimulation } from '@/types/orderedSimulationType';
// import { ExpertAutoMessages } from '@/types/types';

// // const baseUrl = 'http://localhost:4000/api/expert';
// const baseUrl = 'http://10.0.2.2:4000/api/expert';

// interface ExpertName {
//     name: string;
// }
// export const GetExpertNameById = async (id: string): Promise<ExpertName | undefined> => {
//     try {
//         const response = await axios.get<ExpertName>(`${baseUrl}/${id}/name`)
//         console.log(response.data)
//         return response.data;
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }


// interface ExpertAppointmentHistory {
//     date: string;
//     appointments: string[];
// }
// export const GetExpertAppointmentHistoryById = async (id: string): Promise<ExpertAppointmentHistory | undefined> => {
//     try {
//         const response = await axios.get<ExpertAppointmentHistory>(`${baseUrl}/${id}/appointments`)
//         console.log(response.data);
//         return response.data
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }

// interface ExpertCategories {
//     id: string
// }
// export const GetExpertCategoriesByExpertId = async (id: string): Promise<ExpertCategories | undefined> => {
//     try {
//         const response = await axios.get<ExpertCategories>(`${baseUrl}/${id}/categories`);
//         console.log(response.data);
//         return response.data;
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }


// interface ExpertAvailability {
//     date: string;
//     availableHours: string[];
// }
// export const GetExpertAvailabilityByExpertId = async (id: string): Promise<ExpertAvailability[] | undefined> => {
//     try {
//         const response = await axios.get<ExpertAvailability[]>(`${baseUrl}/${id}/availability`);
//         console.log(response.data);
//         return response.data;
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }


// export const AddExpertAvailabilityByIdAndDate = async (id: string, availability: ExpertAvailability[]) => {
//     try {
//         const configurationObject = {
//             method: "post",
//             url: `${baseUrl}/${id}/availability`,
//             data: { availability },
//             headers: {
//                 'Content-Type': 'application/json',
//             },
//         };
//         const response = await axios(configurationObject);
//         console.log(response.data)
//         return response.data;
//     } catch (error) {
//         console.log(error);
//     }
// }

// interface MonthlyIncome {
//     [month: string]: number;
// }

// interface ExpertDashboard {
//     avgRating: number,
//     simulations: OrderedSimulation[],
//     currentIncome: MonthlyIncome,
//     //there's more to it...
// }

// export const GetMonthlyIncommingWithMonthsLimit = async (id: string, limitInMonths: string, limitInDays?: string): Promise<MonthlyIncome | undefined> => {
//     try {
//         const response = await axios.get<MonthlyIncome>(`${baseUrl}/${id}/dashboard`, { params: { days: limitInDays, months: limitInMonths }, });
//         console.log(response.data);
//         return response.data;
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }

// export const GetRecentSimulationsWithDaysLimit = async (id: string, limitInDays: string, limitInMonths?: string): Promise<OrderedSimulation | undefined> => {
//     try {
//         const response = await axios.get<OrderedSimulation>(`${baseUrl}/${id}/dashboard/`, { params: { days: limitInDays, months: limitInMonths }, });
//         console.log(response.data);
//         return response.data;
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }

// export const GetExpertDashboardById = async (id: string, limitInDays: string = '7', limitInMonths: string = '6'): Promise<ExpertDashboard | undefined> => {
//     try {
//         const response = await axios.get<ExpertDashboard>(`${baseUrl}/${id}/dashbord`, { params: { days: limitInDays, months: limitInMonths }, });
//         console.log(response.data);
//         console.log("data fetched!!")
//         return response.data;
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }

// /////קבלת הודעות אוטומטיות של מומחה
// export const GetExpertAutoMessagesById = async (id: string): Promise<ExpertAutoMessages | undefined> => {
//     try {
//         const response = await axios.get<ExpertAutoMessages>(`${baseUrl}/${id}/auto-message`);
//         console.log(response.data);
//         console.log("Expert's data fetched");
//         return response.data;
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }

// ////עדכון הודעות אוטומטיות של מומחה
// export const UpdateExpertAutoMessageEntry = async (
//     expertId: string,
//     type: "noAvailability" | "beforeSimulation" | "technicalUpdate",
//     entry: { message?: string; enabled: boolean }
// ) => {
//     try {
//         const response = await axios.patch(`${baseUrl}/${expertId}/auto-message`, {
//             type,
//             enabled: entry.enabled,
//             message: entry.message, // may be optional if disabling
//         });
//         console.log("Updated autoMessage:", response.data);
//         return response.data;
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// };

// export const approveSimulationRequest = async (simualtionId: string, expertId: string) => {
//     try {
//         const response = await axios.put(`${baseUrl}/approveSimulation/${simualtionId}`, { approvedBy: expertId });
//         console.log('Simulation approved:', response.data);
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }

// export const updateExpertPricingService = async (
//     expertId: string,
//     category: string,
//     duration: '30' | '45' | '60',
//     price: number
// ): Promise<void> => {
//     await axios.put(`${baseUrl}/${expertId}/pricing`, {
//         field: category,
//         duration,
//         price,
//     });
// };