import { AppDispatch } from "@/api/store";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { GetAllCategoriesNames } from "../services/CategoriesService";
import { getAllCategories } from "../slices/SimulationsCategoriesSlice";

export const loadAllSimulationsCategories = () => async (dispatch: AppDispatch) => {
    try {
        const categories = await GetAllCategoriesNames();
        if (categories) {
            dispatch(getAllCategories(categories));
            await AsyncStorage.setItem('professionalCategories', JSON.stringify(categories));
        }
    } catch (error) {
        console.log('Failed to load professional categories from local storage', error);
    }
};

