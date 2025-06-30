export interface FeedbackComment {
    userId: string;
    message: string;
    createdAt: string;
}

export interface LogEntry {
    message: string;
    timestamp: string;
}

export interface ExpertPricing {
    30: number;
    45: number;
    60: number;
}
export interface Simulation {
    duration: any;
    price: any;
    professionalField: any;
    expertId: string;
    simulationId: string;
    pricing: ExpertPricing;
    avgRate: number;
}
export interface OrderedSimulation {
    _id?: string;
    userId: string;
    expertId: string;
    startTime: string;
    endTime: string;
    duratoin: number;
    // duratoin: '30' | '45' | '60'; does not match the server...
    date: string;
    categoryId: any;
    rating: number;
    comment: string;
    status: string;
    issueDescription: string;
    issueReported: boolean;
    issueType: string;
    issueStatus: string;
    simulation: Simulation;

    feedbackComments?: FeedbackComment[];
    logs?: LogEntry[];
    originalSimulationId?: string;
    duplicateDate?: string;
}