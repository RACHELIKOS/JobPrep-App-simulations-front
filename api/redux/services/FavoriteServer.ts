import axios from 'axios';
import { baseUrl } from "../../../app/Key";





export const addExpertToFavorites = async (expertId: string, userId: string, token?: string) => {
  try {
    const response = await axios.patch(
      `${baseUrl}user/${userId}/updateFavorite`,
        { favoriteExperts: [expertId] },
      token
        ? {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        : undefined
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};


export const removeExpertFromFavorites = async (
  expertId: string,
  userId: string,
  token?: string
) => {
  try {
    const response = await axios.patch(
      `${baseUrl}user/${userId}/removeFavorite`,
      { favoriteExperts: [expertId] },
      token
        ? {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        : undefined
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};