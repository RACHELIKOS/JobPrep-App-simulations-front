import axios, { AxiosError } from "axios";
import { CategoriesState } from "@/types/categoriesType";

// const baseUrl = 'http://localhost:4000/api/simulationCategory';
const baseUrl = 'http://10.0.2.2:4000/api/simulationCategory';

export const GetAllCategoriesNames = async (): Promise<CategoriesState['categories'] | undefined> => {
    try {
        const response = await axios.get<CategoriesState>(`${baseUrl}/getAllCategories`);
        console.log(response.data.categories);
        return response.data.categories;
    } catch (error) {
        if (error instanceof AxiosError)
            console.log(error.response?.data);
        else
            console.log(error);
        return undefined;
    }
}










// import axios, { AxiosError } from "axios";
// import { CategoriesState  } from "@/types/categoriesType";

// // const baseUrl = 'http://localhost:4000/api/simulationCategory';
// const baseUrl = 'http://10.0.2.2:4000/api/simulationCategory';

// export const GetAllCategoriesNames = async (): Promise<CategoriesState ['categories'] | undefined> => {
//     try {
//         const response = await axios.get<CategoriesState >(`${baseUrl}/getAllCategories`);
//         console.log(response.data.categories);
//         return response.data.categories;
//     } catch (error) {
//         if (error instanceof AxiosError)
//             console.log(error.response?.data);
//         else
//             console.log(error);
//         return undefined;
//     }
// }