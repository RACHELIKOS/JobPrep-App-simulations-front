import { NavigationProp } from '@react-navigation/native';

export interface ProfessionalField {
  _id: string;
  name: string;
}

export interface Simulation {
  _id: string;
  expertId: string;
  professionalField:ProfessionalField;
  avgRate: number;
  pricing?: { [key: string]: number };
  duration?: number;
  price?: number;
}

export interface ApiResponse {
  simulations: Simulation[];
}

export interface ErrorResponse {
  message: string;
  error?: unknown;
}

export interface ExpertAvailability {
  date: Date;
  availableHours: string[];
}

export interface SimulationPayload {
  userId: string;
  expertId: string;
  date: string;
  startTime: string;
  endTime: string;
  categoryId: string;
  duration: number;
  simulation: string;
  status: string;
}

export interface BookSimulationResponse {
  message: string;
  simulationOrder: {
    _id: string;
  };
}

export interface RouteParams {
  simulation: Simulation;
  selectedDuration: number;
  userId: string;
  expertId: string;
  categoryId: string;
}
