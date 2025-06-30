import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface WeeklyAvailability {
    [day: string]: string[]; // לדוג' 'Monday': ['09:00 - 12:00']
}

export interface Availibility {
    [time: string]: 'available' | 'busy' | 'pending' | 'approved' | 'declined' | null;
}

export interface ExpertAvailibility {
    [expertId: string]: {
        [date: string]: Availibility;
    };
}

export interface ExpertAvailabilityState {
    expertAvailability: ExpertAvailibility;
    expertWeeklyAvailability: {
        [expertId: string]: WeeklyAvailability;
    };
}

const saveExpertAvailabilityToLocalStorage = async (value: ExpertAvailibility) => {
    try {
        await AsyncStorage.setItem('expertAvailability', JSON.stringify(value));
    } catch (error) {
        console.log(error + " - could not store data in local storage");
    }
};

const initialState: ExpertAvailabilityState = {
    expertAvailability: {},
    expertWeeklyAvailability: {},
};

const expertAvailabilitySlice = createSlice({
    name: 'expertAvailability',
    initialState,
    reducers: {
        setExpertAvailability: (
            state,
            action: PayloadAction<{
                expertId: string;
                date: string;
                availability: Availibility;
            }>
        ) => {
            const { expertId, date, availability } = action.payload;

            if (!state.expertAvailability[expertId]) {
                state.expertAvailability[expertId] = {};
            }

            if (!state.expertAvailability[expertId][date]) {
                state.expertAvailability[expertId][date] = {};
            }

            for (const time of Object.keys(availability)) {
                state.expertAvailability[expertId][date][time] = availability[time];
            }

            saveExpertAvailabilityToLocalStorage(state.expertAvailability);
        },

        setWeeklyAvailability: (
            state,
            action: PayloadAction<{ expertId: string; weeklyAvailability: WeeklyAvailability }>
        ) => {
            const { expertId, weeklyAvailability } = action.payload;
            state.expertWeeklyAvailability[expertId] = weeklyAvailability;
            AsyncStorage.setItem(`expertWeeklyAvailability_${expertId}`, JSON.stringify(weeklyAvailability));
        },

        addAvailabilityToExpert: (
            state,
            action: PayloadAction<{ expertId: string; date: string }>
        ) => {
            const { expertId, date } = action.payload;
            if (!state.expertAvailability[expertId]) {
                state.expertAvailability[expertId] = {};
            }
            if (!state.expertAvailability[expertId][date]) {
                state.expertAvailability[expertId][date] = {};
            }
            saveExpertAvailabilityToLocalStorage(state.expertAvailability);
        },

        removeFromExpertAvailability: (
            state,
            action: PayloadAction<{ expertId: string; date: string }>
        ) => {
            const { expertId, date } = action.payload;
            if (state.expertAvailability[expertId]) {
                delete state.expertAvailability[expertId][date];
                saveExpertAvailabilityToLocalStorage(state.expertAvailability);
            }
        },

        updateExpertAppointmentStatus: (
            state,
            action: PayloadAction<{
                expertId: string;
                date: string;
                time: string;
                status: 'approved' | 'declined' | 'pending';
            }>
        ) => {
            const { expertId, date, time, status } = action.payload;
            if (
                state.expertAvailability[expertId] &&
                state.expertAvailability[expertId][date]
            ) {
                state.expertAvailability[expertId][date][time] = status;
                saveExpertAvailabilityToLocalStorage(state.expertAvailability);
            }
        },
    },
});

export const {
    setExpertAvailability,
    setWeeklyAvailability,
    addAvailabilityToExpert,
    removeFromExpertAvailability,
    updateExpertAppointmentStatus,
} = expertAvailabilitySlice.actions;

export default expertAvailabilitySlice.reducer;


















// import { createSlice, PayloadAction } from "@reduxjs/toolkit";
// import AsyncStorage from "@react-native-async-storage/async-storage";

// export interface WeeklyAvailability {
//     [day: string]: string[]; // לדוג' 'Monday': ['09:00 - 12:00']
// }

// export interface ExpertAvailabilityState {
//     expertAvailability: ExpertAvailibility;
//     expertWeeklyAvailability: {
//         [expertId: string]: WeeklyAvailability;
//     };
// }

// export interface Availibility {
//     [time: string]: 'available' | 'busy' | 'pending' | 'approved' | 'declined' | null;
// }

// export interface ExpertAvailibility {
//     [expertId: string]: {
//         [date: string]: Availibility
//     }
// }

// const saveExpertAvailabilityToLocalStorage = async (value: ExpertAvailibility) => {
//     try {
//         await AsyncStorage.setItem('expertAvailability', JSON.stringify(value));
//     } catch (error) {
//         console.log(error + "could not store data in local storage")
//     }
// };

// const initialState: ExpertAvailabilityState = {
//     expertAvailability: {},
//     expertWeeklyAvailability: {},
// };


// const expertAvailabilitySlice = createSlice({
//     name: 'expertAvailability',
//     initialState,
//     reducers: {
//         setExpertAvailability: (
//             state,
//             action: PayloadAction<{
//                 expertId: string;
//                 date: string;
//                 availability: Availibility;
//             }>
//         ) => {
//             const { expertId, date, availability } = action.payload;
//             if (!state[expertId]) {
//                 state[expertId] = {};
//             }
//             if (!state[expertId][date]) {
//                 state[expertId][date] = {};
//             }
//             // state[expertId][date] = availability;
//             for (const time of Object.keys(availability)) {
//                 state[expertId][date][time] = availability[time];
//             }
//             saveExpertAvailabilityToLocalStorage(state);
//         },
//         setWeeklyAvailability: (
//             state,
//             action: PayloadAction<{ expertId: string; weeklyAvailability: WeeklyAvailability }>
//         ) => {
//             const { expertId, weeklyAvailability } = action.payload;
//             state.expertWeeklyAvailability[expertId] = weeklyAvailability;
//             AsyncStorage.setItem(`expertWeeklyAvailability_${expertId}`, JSON.stringify(weeklyAvailability));
//         },
//         addAvailabilityToExpert: (
//             state,
//             action: PayloadAction<{
//                 expertId: string;
//                 date: string;
//             }>
//         ) => {
//             const { expertId, date } = action.payload;
//             if (!state[expertId]) {
//                 state[expertId] = {};
//             }
//             if (!state[expertId][date]) {
//                 state[expertId][date] = {};
//             }
//             saveExpertAvailabilityToLocalStorage(state);
//         },

//         removeFromExpertAvailability: (
//             state,
//             action: PayloadAction<{
//                 expertId: string,
//                 date: string,
//             }>
//         ) => {
//             const { expertId, date } = action.payload;
//             if (state[expertId]) {
//                 delete state[expertId][date];
//                 saveExpertAvailabilityToLocalStorage(state);
//             }
//         },
//         updateExpertAppointmentStatus: (
//             state: ExpertAvailibility,
//             action: PayloadAction<{ expertId: string, date: string, time: string, status: 'approved' | 'declined' | 'pending' }>
//         ) => {
//             const { expertId, date, time, status } = action.payload;
//             if (state[expertId] && state[expertId][date]) {
//                 state[expertId][date][time] = status;
//                 saveExpertAvailabilityToLocalStorage(state)
//             }
//         },


//     },
// });

// export const { updateExpertAppointmentStatus, setExpertAvailability, removeFromExpertAvailability, addAvailabilityToExpert, setWeeklyAvailability } = expertAvailabilitySlice.actions;
// export default expertAvailabilitySlice.reducer;