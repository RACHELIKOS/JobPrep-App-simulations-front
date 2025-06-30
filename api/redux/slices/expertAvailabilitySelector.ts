import { RootState } from "@/api/store";


export const getAppointmentsByDate = (state: RootState, expertId: string) => {
    const expert = state.expertAvailability[expertId];
    if (!expert) {
        return {};
    }

    const appointments: { [date: string]: { [time: string]: 'available' | 'busy' | 'pending' | 'approved' | 'declined' | null } } = {};

    for (const date in expert) {
        const dateAppointments = expert[date];
        appointments[date] = {};
        for (const time in dateAppointments) {
            appointments[date] = {
                ...appointments[date],
                [time]: dateAppointments[time],
            };
            //orr:
            // appointments[date][time] = dateAppointments[time];
        }
    }
    return appointments;
};