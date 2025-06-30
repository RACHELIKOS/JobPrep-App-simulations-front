import axios, { AxiosResponse } from "axios";
import { baseUrlissues } from "../../../app/Key";
import { baseUrl } from "@/app/Key";

export const addIssue = async (newIssue: FormData, token: string): Promise<AxiosResponse> => {
  console.log(`this is the token: ${token}`);
  return axios.post(`${baseUrl}complaints/`, newIssue, {
    headers: {
      'Content-Type': 'multipart/form-data',
      'Authorization': token,
    },
  });
};