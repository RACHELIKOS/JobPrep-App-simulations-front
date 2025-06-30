import axios, { AxiosResponse } from "axios";

import { baseUrl } from "../../../app/Key"; // בהנחה ש-baseUrl מכיל את כתובת ה-API שלך
import { SimulationReminder } from '../../../app/models/ReminderModel'; // מוודאת שיש לך ממשק Rating מוגדר



// נקודת הקצה הספציפית עבור שליפת תזכורת לסימולציה

// דוגמה נוספת לשליפת תזכורת לפי מזהה סימולציה ספציפי
export const getSimulationReminderById = async (
  simulationId: string,
  token: string
): Promise<AxiosResponse<SimulationReminder>> => {
  return axios.post(`${baseUrl}orderedSimulation/remindBeforeSimultion/${simulationId}`, {
    headers: { Authorization: `Bearer ${token}` },

  });
};


// export const getSimulationReminderById = async (
//   simulationId: string,
//   token: string
// ): Promise<AxiosResponse<SimulationReminder>> => {
//   try {
//     const response = await axios.post(
//       `${baseUrl}orderedSimulation/remindBeforeSimultion/${simulationId}`,
//       // {}, // No body needed for this endpoint
//       {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       }
//     );
//     return response;
//   } catch (error: any) {
//     throw error.response?.data || { message: 'שגיאה לא ידועה בקריאה לשרת' };
//   }
// };

export const confirmSimulation = async (simulationId: string, token: string) => {
  try {
    const response = await axios.post(
      `${baseUrl}simulations/:${simulationId}/remind`, // Adjust this endpoint as per your backend API
      {}, // You might send a body here if your backend requires it (e.g., { confirmed: true })
      {
        headers: {
          authorization: `Bearer ${token}`,
        },
      }
    );
    return response;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message || 'Failed to confirm attendance via API.');
    }
    throw error;
  }
};













// // פונקציה לשליפת תזכורת לסימולציה עתידית מהשרת
// export const getUpcomingSimulationReminder = async (
//   userId: string, // או מזהה אחר שיאפשר לשרת לזהות את התזכורת הרלוונטית
//   token: string
// ): Promise<AxiosResponse<SimulationReminder>> => {
//   return axios.get(`${reminderEndpoint}/${userId}`, { // שימוש בפרמטר userId בנתיב או כפרמטר שאילתה
//     headers: {
//       authorization: token,
//     },
//   });
// };

// // דוגמה נוספת אם אתה רוצה לשלוף את כל התזכורות הקרובות (ייתכן שתצטרך פרמטרים נוספים)
// export const getAllUpcomingSimulationReminders = async (
//   token: string
// ): Promise<AxiosResponse<SimulationReminder[]>> => {
//   return axios.get(reminderEndpoint, {
//     headers: {
//       authorization: token,
//     },
//   });
// };
