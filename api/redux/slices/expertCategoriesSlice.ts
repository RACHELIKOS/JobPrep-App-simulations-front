import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import AsyncStorage from '@react-native-async-storage/async-storage';


export type TimeSlot = '30' | '45' | '60';
export type CategoryPricing = Partial<Record<TimeSlot, number>>;
export interface ExpertPricing {
    [categoryName: string]: CategoryPricing;
};
export interface ExpertSate {
    [expertId: string]: ExpertPricing;
}

const saveExpertCategoriesInLocalStorage = async (value: any) => {
    try {
        await AsyncStorage.setItem('expertCategories', JSON.stringify(value));
    } catch (error) {
        console.log(error + "could not store data in local storage")
    }
};

const initialState: ExpertSate = {};

const expertCategoriesSlice = createSlice({
    name: 'expertCategories',
    initialState,
    reducers: {
        setPricing: (
            state,
            action: PayloadAction<{
                expertId: string,
                category: string;
                duration: TimeSlot;
                price: number;
            }>
        ) => {
            const { expertId, category, duration, price } = action.payload;
            if (!state[expertId]) {
                state[expertId] = {};
            }
            if (!state[expertId][category]) {
                state[expertId][category] = {};
            }
            state[expertId][category][duration] = price;
            saveExpertCategoriesInLocalStorage(state);
        },
        removeFromExpertCategoriesArr: (
            state,
            action: PayloadAction<{
                expertId: string,
                category: string;
            }>
        ) => {
            const { expertId, category } = action.payload;
            if (state[expertId]) {
                const updatedExpertCategories = {
                    ...state,
                    [expertId]: { ...state[expertId] }
                };
                delete updatedExpertCategories[expertId][category];
                saveExpertCategoriesInLocalStorage(updatedExpertCategories);
                return updatedExpertCategories;
            }
            return state;
        },
        setExpertCategory: (
            state,
            action: PayloadAction<{ expertId: string }>
        ) => {
            delete state[action.payload.expertId];
            saveExpertCategoriesInLocalStorage(state);
        },
        addCategoryToExpert: (
            state,
            action: PayloadAction<{
                expertId: string;
                category: string;
            }>
        ) => {
            const { expertId, category } = action.payload;
            if (!state[expertId]) {
                state[expertId] = {};
            }
            if (!state[expertId][category]) {
                state[expertId][category] = {};
            }
            saveExpertCategoriesInLocalStorage(state);
        },
    },
});

export const { setPricing, removeFromExpertCategoriesArr, setExpertCategory, addCategoryToExpert } = expertCategoriesSlice.actions
export default expertCategoriesSlice.reducer