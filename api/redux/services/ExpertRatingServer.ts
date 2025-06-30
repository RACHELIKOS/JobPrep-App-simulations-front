import axios, { AxiosResponse } from "axios";


import { Rating } from '../../../app/models/RatingsModel'; // מוודאת שיש לך ממשק Rating מוגדר
import { baseUrl } from "../../../app/Key";


export const add = async (newRating: Rating, token: string): Promise<AxiosResponse> => {
    const requestBody = {
        rating: newRating.rating,
        comment: newRating.fidbek,
    };
    return axios.patch(`${baseUrl}orderedSimulation/rateExpertAfterSimulation/${newRating.simulationId}`,
        requestBody, {
        headers: {
            authorization: `Bearer ${token}`,
        },
    });
};