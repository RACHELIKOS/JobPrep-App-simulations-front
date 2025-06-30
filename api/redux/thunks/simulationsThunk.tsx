import { AppDispatch } from "@/api/store";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { Simulation } from "@/types/createSimulationTypas";
import { addNewSimulation } from "../slices/simulationSlice";
import simulationService from "../services/Simulation";



export const createAndStoreNewSimulation = (simulationData: {
    expertId: string;
    professionalField: string;
    pricing: {
      30: number;
      45: number;
      60: number;
    };
  }) => async (dispatch: AppDispatch) => {
    try {
      // נסיון לקרוא לשרת
      const createdSimulation: Simulation = await simulationService.createNewSimulation(simulationData);
  
      // אם הצליח – ממשיכים רגיל
      const storedSimulations = await AsyncStorage.getItem("simulations");
      const parsedSimulations: Simulation[] = storedSimulations ? JSON.parse(storedSimulations) : [];
      const updatedSimulations = [...parsedSimulations, createdSimulation];
      await AsyncStorage.setItem("simulations", JSON.stringify(updatedSimulations));
      dispatch(addNewSimulation(createdSimulation));
      console.log("✅ Simulation created, stored locally, and added to Redux.");
    } catch (error) {
      console.warn("⚠️ Server not ready. Using mock simulation data instead.");
  
      // יצירת אובייקט מזויף במקום קריאה מהשרת
      const mockSimulation: Simulation = {
        _id: Date.now().toString(), // או שימוש ב-UUID לייצר מזהה ייחודי
        expertId: simulationData.expertId, // מחרוזת תקינה, למשל "606..." (ObjectId)
        professionalField: simulationData.professionalField, // שים לב לשם השדה המתוקן
        pricing: simulationData.pricing,
        avgRate: 0, // ברירת מחדל
      };
      
      // אותו תהליך רק עם הנתונים המזויפים
      const storedSimulations = await AsyncStorage.getItem("simulations");
      const parsedSimulations: Simulation[] = storedSimulations ? JSON.parse(storedSimulations) : [];
      const updatedSimulations = [...parsedSimulations, mockSimulation];
      await AsyncStorage.setItem("simulations", JSON.stringify(updatedSimulations));
      dispatch(addNewSimulation(mockSimulation));
      console.log("✅ Mock simulation stored locally and added to Redux.");
      console.log(mockSimulation);
    }
  };
  

////this function is to use whaen there's the function to add a new simulation in the server
// export const createAndStoreNewSimulation = (simulationData: {
//     expertId: string;
//     proffessionalField: string;
//     pricing: {
//         30: number;
//         45: number;
//         60: number;
//     };
// }) => async (dispatch: AppDispatch) => {
//     try {
//         const createdSimulation: Simulation = await simulationService.createNewSimulation(simulationData);
//         const storedSimulations = await AsyncStorage.getItem("simulations");
//         const parsedSimulations: Simulation[] = storedSimulations ? JSON.parse(storedSimulations) : [];
//         const updatedSimulations = [...parsedSimulations, createdSimulation];
//         await AsyncStorage.setItem("simulations", JSON.stringify(updatedSimulations));
//         dispatch(addNewSimulation(createdSimulation));
//         console.log("✅ Simulation created, stored locally, and added to Redux.");
//     } catch (error) {
//         console.error("❌ Failed to create and store simulation:", error);
//     }
// };


export const loadSimulationsFromAsyncStorage = () => async (dispatch: AppDispatch) => {
    try {
        const storedSimulations = await AsyncStorage.getItem("simulations");
        const parsedSimulations: Simulation[] = storedSimulations ? JSON.parse(storedSimulations) : [];

        parsedSimulations.forEach(sim => dispatch(addNewSimulation(sim)));
    } catch (error) {
        console.error("❌ Failed to load simulations:", error);
    }
};
