import { AppDispatch, RootState } from "@/api/store";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { WeeklyAvailability, setExpertAvailability, setWeeklyAvailability } from "../slices/expertAvailabilitySlice";
import { GetExpertAvailabilityByExpertId, AddExpertAvailabilityByIdAndDate, updateWeeklyAvailability } from "../services/ExpertService";
import { Availibility, ExpertAvailibility } from "../slices/expertAvailabilitySlice";
import { AnyAction, ThunkAction } from "@reduxjs/toolkit";

export const loadExpertAvailabilityThunk = (expertId: string) => async (dispatch: AppDispatch) => {
    try {
        const data = await GetExpertAvailabilityByExpertId(expertId);
        if (!data) return;
        const availabilityToSave: ExpertAvailibility = { [expertId]: {} };
        data.forEach(entry => {
            const availability: Availibility = {};
            entry.availableHours.forEach(range => {
                availability[range] = 'available'
            });

            dispatch(setExpertAvailability({
                expertId,
                date: entry.date,
                availability
            }));
            availabilityToSave[expertId][entry.date] = availability;
        });

        await AsyncStorage.setItem('expertAvailability', JSON.stringify(availabilityToSave));
        console.log(`Loaded and saved availability for expert ${expertId}`);
    } catch (error) {
        console.error("Failed to load and store availability", error);
    }
};



export const updateExpertAvailabilityThunk =
    (expertId: string, date: string, availability: Availibility): ThunkAction<Promise<void>, RootState, unknown, AnyAction> =>
        async (dispatch, getState) => {
            try {
                const formattedAvailability = [{
                    date,
                    availableHours: Object.entries(availability)
                        .filter(([_, status]) => status === 'available')
                        .map(([time]) => time),
                }];

                await AddExpertAvailabilityByIdAndDate(expertId, formattedAvailability);

                dispatch(setExpertAvailability({
                    expertId,
                    date,
                    availability
                }));

                const updatedAvailability = getState().expertAvailability;
                await AsyncStorage.setItem(`expertAvailability`, JSON.stringify(updatedAvailability));
                console.log(`Updated availability for expert ${expertId} on ${date}`);
            } catch (error) {
                console.error("Failed to update availability:", error);
            }
        };


export const updateWeeklyAvailabilityThunk =
    (expertId: string, weeklyAvailability: WeeklyAvailability) =>
        async (dispatch: AppDispatch) => {
            try {
                const formattedForServer = Object.entries(weeklyAvailability).map(
                    ([dayOfWeek, availableHours]) => ({
                        dayOfWeek,
                        availableHours,
                    })
                );
                await updateWeeklyAvailability(expertId, formattedForServer);
                dispatch(setWeeklyAvailability({ expertId, weeklyAvailability }));
                console.log("Weekly availability updated");
            } catch (err) {
                console.error("Thunk failed:", err);
            }
        };