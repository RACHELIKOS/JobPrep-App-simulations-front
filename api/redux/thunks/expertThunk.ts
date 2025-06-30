import { AppDispatch } from "../../store";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { setExpertDashboard } from "../slices/expertDashboardSlice";
import { GetExpertDashboardById } from "@/api/redux/services/ExpertService";
import { ExpertAutoMessages, Expert } from "@/types/types";
import { updateAutoMessage } from "../slices/ExpertSlice";
import { getOrderedSimulationsForApproval } from "../slices/OrderedSimulationSlice";
import { GetExpertOrderedSimulationsForApproval } from "@/api/redux/services/ExpertService";
import { updateWeeklyAvailability } from "@/api/redux/services/ExpertService";
import { WeeklyAvailability, setWeeklyAvailability } from "../slices/expertAvailabilitySlice";

export const loadExpertDashboardFromLocalStorage = (expertId: string) => async (dispatch: AppDispatch) => {
    try {
        const dashboard = await GetExpertDashboardById(expertId);
        if (dashboard) {
            dispatch(setExpertDashboard(dashboard));
            await AsyncStorage.setItem(`expertDashboard-${expertId}`, JSON.stringify(dashboard));
            console.log("Expert's dashboard:" + dashboard)
        }
    } catch (error) {
        console.log("Failed to load and store dashboard", error);
    }
};

export const saveSimulationsForApprovalToLocalStorage = (expertId: string) => async (dispatch: AppDispatch) => {
    try {
        const simulationsForApproval = await GetExpertOrderedSimulationsForApproval(expertId);
        if (simulationsForApproval) {
            dispatch(getOrderedSimulationsForApproval(simulationsForApproval));
            await AsyncStorage.setItem('orderedSimulationsForApproval', JSON.stringify(simulationsForApproval));
        }
    } catch (error) {
        console.error("Failed to fetch and save simulations for approval", error);
    }
}

export const updateAutoMessagesThunk =
    (expertId: string, autoMessages: ExpertAutoMessages) =>
        async (dispatch: AppDispatch, getState: () => { expert: { arr: Expert[] } }) => {
            try {
                dispatch(updateAutoMessage({ expertId, autoMessages }));
                const updatedExperts = getState().expert.arr;
                await AsyncStorage.setItem("expertData", JSON.stringify(updatedExperts));
            } catch (error) {
                console.log("Failed to update and store auto messages:", error);
            }
        };




//not usefull for now, only gets the data from local storage
//does not get data from server!!
//does not update redux!!
// export const loadDashboardFromStorage = (expertId: string) => async (dispatch: AppDispatch) => {
//     try {
//         const saved = await AsyncStorage.getItem(`expertDashboard-${expertId}`);
//         if (saved) {
//             const parsed = JSON.parse(saved);
//             dispatch(setExpertDashboard(parsed));
//         }
//     } catch (error) {
//         console.log("Error loading dashboard from storage", error);
//     }
// };
