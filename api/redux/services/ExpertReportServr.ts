import axios from 'axios';
import { baseUrl } from "../../../app/Key";

interface TaxReportPayload {
  year: number;
  month: number;
}

export interface FetchedTaxReportFile {
  uri: string;
  name: string;
}

export const fetchExpertMonthlyTaxReport = async (
  expertId: string,
  payload: TaxReportPayload,
  token: string
): Promise<FetchedTaxReportFile> => {
  try {
    const { month, year } = payload;

    console.log("🔄 Sending request to tax report endpoint with:", payload);
    const response = await axios.post(
      `${baseUrl}expert/taxReport/${expertId}`,
      payload,
      {
        responseType: 'arraybuffer', // חשוב: קבלת תגובה כ-ArrayBuffer
        headers: {
          authorization: `Bearer ${token}`,
        },
      }
    );

    console.log(" Response received from server:", response.status, response.headers['content-type']);

    if (response.status === 200 && response.headers['content-type']?.includes('application/pdf')) {
      // **התיקון כאן: המרה ידנית של ArrayBuffer ל-Base64 ללא שימוש ב-Buffer**
      const uint8Array = new Uint8Array(response.data);
      let binaryString = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binaryString += String.fromCharCode(uint8Array[i]);
      }
      const base64Pdf = btoa(binaryString); // btoa זמין בסביבות דפדפן/React Native

      const dataUri = `data:application/pdf;base64,${base64Pdf}`;

      return {
        uri: dataUri,
        name:  `${month}/${year}`,
      };
    } else if (response.headers['content-type']?.includes('application/json')) {
      const errorData = JSON.parse(new TextDecoder().decode(response.data));
      throw new Error(errorData.message || 'Server returned an error in JSON format.');
    } else {
      throw new Error(`Unexpected response type from server: ${response.headers['content-type'] || 'No Content-Type'}`);
    }

  } catch (error: any) {
    console.error(" Error fetching expert tax report:", error.response?.data || error.message);

    let errorMessage = 'Failed to fetch tax report.';
    if (axios.isAxiosError(error) && error.response) {
      try {
        // אם השגיאה היא ArrayBuffer, ננסה לפענח אותה כ-JSON
        if (error.response.data instanceof ArrayBuffer) {
          const errorResponseText = new TextDecoder().decode(error.response.data);
          const errorJson = JSON.parse(errorResponseText);
          errorMessage = errorJson.message || error.message || errorMessage;
        } else {
          errorMessage = error.response.data.message || error.message || errorMessage;
        }
      } catch (e) {
        // אם הפענוח נכשל, נשתמש בהודעה הכללית
        errorMessage = error.message || errorMessage;
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    throw new Error(errorMessage);
  }
};