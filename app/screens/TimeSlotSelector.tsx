import React, { useEffect } from 'react';
import { Pressable, StyleSheet, ScrollView, Text, View } from 'react-native';
import { useReduxDispatch, useReduxSelector, RootState } from '@/api/store';
import {
    setWeeklyAvailability,
} from '@/api/redux/slices/expertAvailabilitySlice';
import { updateWeeklyAvailabilityThunk } from '@/api/redux/thunks/expertThunk';
import AsyncStorage from '@react-native-async-storage/async-storage';


const TimeSlotSelector = () => {
    const dispatch = useReduxDispatch();


    return (
        <View >
            
           </View>
    );
};

export default TimeSlotSelector;

















// //trying to make a time slot unavailable: does not work
// import { RootState, useReduxSelector, useReduxDispatch } from "@/redux/store";
// import { useState, useEffect } from "react";
// import { Pressable, StyleSheet, ScrollView } from "react-native";
// import { Text, View } from "react-native-animatable";
// import AsyncStorage from '@react-native-async-storage/async-storage';


// import { getAppointmentsByDate } from "@/selectors/expertAvailabilitySelector";
// import { Availibility, setExpertAvailability, updateExpertAppointmentStatus } from "@/redux/expertAvailabilitySlice";

// const TIME_SLOTS = [
//     '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00',
//     '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
//     '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00',
//     '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30', '00:00'
// ];

// interface TimeSlotSelectorProps {
//     selectedDate: string | undefined;
// }

// const expertId = "expert123";

// const TimeSlotSelector = ({ selectedDate }: TimeSlotSelectorProps) => {

//     const dispatch = useReduxDispatch();
//     const takenAppointments = useReduxSelector((state: RootState) => getAppointmentsByDate(state, expertId));
//     const expertAvailability = useReduxSelector((state: RootState) => state.expertAvailability[expertId]?.[selectedDate as string] || {});

//     useEffect(() => {
//         const loadExpertAvailabilityFromLocalStorage = async () => {
//             try {
//                 const storedData = await await AsyncStorage.getItem('expertAvailability');
//                 if (storedData) {
//                     const parsedData = JSON.parse(storedData);
//                     if (parsedData[expertId] && parsedData[expertId][selectedDate as string]) {
//                         dispatch(setExpertAvailability({
//                             expertId: expertId,
//                             date: selectedDate as string,
//                             availability: parsedData[expertId][selectedDate as string],
//                         }))
//                     }
//                 }
//             } catch (error) {
//                 console.error("Failed to load availability from storage:", error);
//             }
//         };
//         if (selectedDate) {
//             loadExpertAvailabilityFromLocalStorage();
//         }
//     }, [selectedDate]);

//     // Toggle the availability for a specific time slot on the selected date
//     const toggleAvailableTimeSlot = (time: string, wasAvailable: boolean) => {
//         console.log(wasAvailable);
//         if (!selectedDate) return;

//         const updatedAvailability = { ...expertAvailability };

//         if (wasAvailable) {
//             delete updatedAvailability[time];
//         } else {
//             updatedAvailability[time] = 'available';
//         }

//         dispatch(setExpertAvailability({
//             expertId: expertId,
//             date: selectedDate,
//             availability: updatedAvailability,
//         }));
//     };

//     // const toggleAvailableTimeSlot = async (time: string, wasAvailable: boolean) => {
//     //     if (!selectedDate) return;

//     //     // const isCurrentlyAvailable = expertAvailability[time] === 'available';
//     //     const updatedAvailability = { ...expertAvailability };

//     //     if (wasAvailable) {
//     //         delete updatedAvailability[time];
//     //     } else {
//     //         updatedAvailability[time] = 'available';
//     //     }

//     //     dispatch(setExpertAvailability({
//     //         expertId: expertId,
//     //         date: selectedDate,
//     //         availability: updatedAvailability,
//     //     }));

//     //     try {
//     //         const storedData = await AsyncStorage.getItem('expertAvailability');
//     //         const parsedData = storedData ? JSON.parse(storedData) : {};
//     //         const updatedData = {
//     //             ...parsedData,
//     //             [expertId]: {
//     //                 ...(parsedData[expertId] || {}),
//     //                 [selectedDate]: updatedAvailability,
//     //             },
//     //         };
//     //         await AsyncStorage.setItem('expertAvailability', JSON.stringify(updatedData));
//     //     } catch (error) {
//     //         console.error("Failed to save availability:", error);
//     //     }
//     // };

//     // const toggleAvailableTimeSlot = (time: string) => {
//     //     if (!selectedDate) return;

//     //     const isCurrentlyAvailable = expertAvailability[time] === 'available';
//     //     const updatedAvailability = { ...expertAvailability };

//     //     if (isCurrentlyAvailable) {
//     //         delete updatedAvailability[time]; // remove availability if already available
//     //     } else {
//     //         updatedAvailability[time] = 'available'; // otherwise mark as available
//     //     }

//     //     dispatch(setExpertAvailability({
//     //         expertId: expertId,
//     //         date: selectedDate,
//     //         availability: updatedAvailability,
//     //     }));
//     // };


//     // Update appointment status (approve or decline) for a specific time slot
//     const updateAppointmentStatus = (time: string, status: 'approved' | 'declined') => {
//         if (!selectedDate || !takenAppointments[selectedDate]) return;

//         // Dispatch action to update appointment status in Redux store
//         dispatch(updateExpertAppointmentStatus({
//             expertId: expertId,
//             date: selectedDate,
//             time: time,
//             status: status,
//         }));
//     };

//     // Render individual time slot with status and actions
//     const renderTimeSlot = (time: string) => {
//         const appointmentStatus = takenAppointments[selectedDate as any]?.[time];
//         const isAvailable = expertAvailability[time] === 'available';

//         return (
//             <View key={time} style={styles.slotContainer}>
//                 <View
//                     style={[
//                         styles.timeBox,
//                         appointmentStatus && styles.takenSlot,
//                         isAvailable && !appointmentStatus && styles.availableSlot
//                     ]}
//                 >
//                     <Text style={[
//                         styles.timeText,
//                         appointmentStatus && styles.takenText,
//                         isAvailable && !appointmentStatus && styles.availableText
//                     ]}>
//                         {time}
//                     </Text>

//                     {/* אם יש תור קיים */}
//                     {appointmentStatus ? (
//                         <View style={styles.statusSection}>
//                             <Text>Status: {appointmentStatus}</Text>

//                             {/* אם התור ממתין לאישור */}
//                             {appointmentStatus === 'pending' && (
//                                 <View style={styles.actionsRow}>
//                                     <Pressable
//                                         style={styles.approveBtn}
//                                         onPress={() => updateAppointmentStatus(time, 'approved')}
//                                     >
//                                         <Text style={styles.btnText}>Approve</Text>
//                                     </Pressable>
//                                     <Pressable
//                                         style={styles.declineBtn}
//                                         onPress={() => updateAppointmentStatus(time, 'declined')}
//                                     >
//                                         <Text style={styles.btnText}>Decline</Text>
//                                     </Pressable>
//                                 </View>
//                             )}
//                         </View>
//                     ) : (
//                         // אין תור קיים
//                         <View style={styles.statusSection}>
//                             {/* אם הזמן זמין */}
//                             {isAvailable && (
//                                 <Text>Status: available</Text>
//                             )}

//                             {/* כפתור להוספה או הסרה של זמינות */}
//                             <Pressable onPress={() => toggleAvailableTimeSlot(time, isAvailable)}>
//                                 <Text style={styles.toggleAvailabilityText}>
//                                     {isAvailable ? 'Remove Availability' : 'Mark as Available'}
//                                 </Text>
//                             </Pressable>
//                         </View>
//                     )}
//                 </View>
//             </View>
//         );
//     };

//     // const renderTimeSlot = (time: string) => {
//     //     const status = takenAppointments[selectedDate as any]?.[time];
//     //     const isAvailable = expertAvailability[time] === 'available';

//     //     return (
//     //         <View key={time} style={styles.slotContainer}>
//     //             <View
//     //                 style={[styles.timeBox, status && styles.takenSlot, isAvailable && styles.availableSlot]}
//     //             >
//     //                 <Text style={[styles.timeText, status && styles.takenText, isAvailable && styles.availableText]}>
//     //                     {time}
//     //                 </Text>

//     //                 {status ? (
//     //                     <View style={styles.statusSection}>
//     //                         <Text>Status: {status}</Text>
//     //                         {status === 'pending' && (
//     //                             <View style={styles.actionsRow}>
//     //                                 <Pressable
//     //                                     style={styles.approveBtn}
//     //                                     onPress={() => updateAppointmentStatus(time, 'approved')}
//     //                                 >
//     //                                     <Text style={styles.btnText}>Approve</Text>
//     //                                 </Pressable>
//     //                                 <Pressable
//     //                                     style={styles.declineBtn}
//     //                                     onPress={() => updateAppointmentStatus(time, 'declined')}
//     //                                 >
//     //                                     <Text style={styles.btnText}>Decline</Text>
//     //                                 </Pressable>
//     //                             </View>
//     //                         )}
//     //                     </View>
//     //                 ) : (
//     //                     <Pressable onPress={() => toggleAvailableTimeSlot(time)}>
//     //                         <Text style={styles.toggleAvailabilityText}>
//     //                             {isAvailable ? 'Available (Click to remove)' : 'Mark as Available'}
//     //                         </Text>
//     //                     </Pressable>
//     //                 )}
//     //             </View>
//     //         </View>
//     //     );
//     // };

//     return (
//         <>
//             <Text>Select Time Slot for {selectedDate}</Text>
//             <ScrollView>
//                 {TIME_SLOTS.map(renderTimeSlot)}
//             </ScrollView>
//         </>
//     );
// };

// export default TimeSlotSelector;

// const styles = StyleSheet.create({
//     slotContainer: {
//         marginBottom: 12,
//         width: '100%',
//     },
//     timeBox: {
//         backgroundColor: '#f9f9f9',
//         padding: 12,
//         borderRadius: 10,
//         borderWidth: 1,
//         borderColor: '#ddd',
//     },
//     availableSlot: {
//         backgroundColor: '#e0f7f7',
//         borderColor: '#008080',
//     },
//     takenSlot: {
//         backgroundColor: '#fff0f0',
//         borderColor: '#f44336',
//     },
//     timeText: {
//         color: '#333',
//         fontSize: 16,
//         fontWeight: 'bold',
//     },
//     takenText: {
//         color: '#d32f2f',
//     },
//     availableText: {
//         color: '#008080',
//     },
//     statusSection: {
//         marginTop: 4,
//     },
//     toggleAvailabilityText: {
//         color: '#555',
//         textDecorationLine: 'underline',
//         marginTop: 4,
//     },
//     actionsRow: {
//         flexDirection: 'row',
//         marginTop: 6,
//     },
//     approveBtn: { backgroundColor: '#4caf50', padding: 8, borderRadius: 8, marginRight: 10 },
//     declineBtn: { backgroundColor: '#f44336', padding: 8, borderRadius: 8 },
//     btnText: { color: '#fff', fontWeight: 'bold' },
// });










