import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import simulationService from '../services/Simulation';
// import { SimulationData } from '../../types';
import { Simulation } from '@/types/createSimulationTypas';

interface SimulationState {
  simulations: Simulation[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: SimulationState = {
  simulations: [],
  status: 'idle',
  error: null,
};

export const fetchAllSimulations = createAsyncThunk(
  'simulations/fetchAll',
  async () => {
    const response = await simulationService.getAllSimulations();
    return response;
  }
);

const simulationSlice = createSlice({
  name: 'simulations',
  initialState,
  reducers: {
    resetSimulations: (state) => {
      state.simulations = [];
      state.status = 'idle';
      state.error = null;
    },
    addNewSimulation: (state, action: PayloadAction<Simulation>) => {
      state.simulations.push(action.payload);

    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllSimulations.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAllSimulations.fulfilled, (state, action: PayloadAction<SimulationData[]>) => {
        state.status = 'succeeded';
        state.simulations = action.payload;
      })
      .addCase(fetchAllSimulations.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Something went wrong';
      });
  },
});

export const { resetSimulations, addNewSimulation } = simulationSlice.actions;

export default simulationSlice.reducer;
