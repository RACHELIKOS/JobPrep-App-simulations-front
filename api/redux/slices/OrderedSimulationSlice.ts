import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { OrderedSimulation } from "@/types/orderedSimulationType";
import { saveSimulationsForApprovalToLocalStorage } from "../thunks/expertThunk";

interface OrderedSimulationsState {
    orderedSimulations: OrderedSimulation[];
}

const initialState: OrderedSimulationsState = {
    orderedSimulations: [],
};

const saveOrderedSimulationsToStorage = async (value: OrderedSimulation[]) => {
    try {
        await AsyncStorage.setItem('orderedSimulations', JSON.stringify(value));
    } catch (error) {
        console.log("Failed to store ordered simulations:", error);
    }
}

const orderedSimulationSlice = createSlice({
    name: 'orderedSimulation',
    initialState,
    reducers: {
        setOrderedSimulations: (
            state,
            action: PayloadAction<OrderedSimulation[]>
        ) => {
            state.orderedSimulations = action.payload;
            saveOrderedSimulationsToStorage(state.orderedSimulations);
        },

        getOrderedSimulationsForApproval: (state, action: PayloadAction<OrderedSimulation[]>) => {
            state.orderedSimulations = action.payload;
        },

        addOrderedSimulation: (
            state,
            action: PayloadAction<OrderedSimulation>
        ) => {
            state.orderedSimulations.push(action.payload);
            saveOrderedSimulationsToStorage(state.orderedSimulations);
        },

        removeOrderedSimulation: (
            state,
            action: PayloadAction<string>
        ) => {
            state.orderedSimulations = state.orderedSimulations.filter(
                (sim) => sim.simulation.simulationId !== action.payload
            );
            saveOrderedSimulationsToStorage(state.orderedSimulations);
        },
    }
})

export const {setOrderedSimulations, getOrderedSimulationsForApproval, addOrderedSimulation, removeOrderedSimulation} = orderedSimulationSlice.actions;
export default orderedSimulationSlice.reducer;