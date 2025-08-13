
// // import React, { useState, useEffect, useCallback, useMemo } from 'react';
// // import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert } from 'react-native';
// // import { Picker } from '@react-native-picker/picker';
// // import { Calendar } from 'react-native-calendars';
// // import { parse, format } from 'date-fns';
// // import { useSelector } from 'react-redux';
// // import { useNavigation, useRoute } from '@react-navigation/native';
// // import { RootState } from '@/api/store';
// // import { fetchExpertAvailability, bookSimulation } from '../../api/redux/services/CreateSimulationServer';
// // import { Simulation, ExpertAvailability, SimulationPayload, RouteParams } from '../../types/createSimulationTypas';
// // import { useLocalSearchParams } from 'expo-router';
// // import { useRouter } from 'expo-router';
// // import { GetExpertAutoMessagesById } from '../../api/redux/services/ExpertService';

// // const ExpertCalendarUI: React.FC = () => {
// //   const params = useLocalSearchParams();
// //   const router = useRouter(); 
// //   const route = useRoute<any>();
// //   const navigation = useNavigation();
// //   const { simulation, userId, expertId, categoryId } = {
// //     simulation: JSON.parse(params.simulation as string),
// //     userId: params.userId as string,
// //     expertId: params.expertId as string,
// //     categoryId: params.categoryId as string
// //   };
// //   const token = useSelector((state: RootState) => state.user?.token);
// //   const [selectedDate, setSelectedDate] = useState<Date | null>(null);
// //   const [availableDatesWithHours, setAvailableDatesWithHours] = useState<ExpertAvailability[]>([]);
// //   const [availableHours, setAvailableHours] = useState<string[]>([]);
// //   const [selectedHour, setSelectedHour] = useState<string>('');
// //   const [loading, setLoading] = useState(true);
// //   const [confirmLoading, setConfirmLoading] = useState(false);
// //   const [markedDates, setMarkedDates] = useState<Record<string, any>>({});
// //   const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
// //   const [autoMessages, setAutoMessages] = useState<any>(null);

// //   const todayStringForCalendar = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

// //   const fetchAvailability = useCallback(async () => {
// //     if (!expertId || !token) {
// //       console.warn('Expert ID or Token not available yet.');
// //       setLoading(false);
// //       return;
// //     }
// //     try {
// //       const data = await fetchExpertAvailability(expertId, token);
// //       const dataFromApi = data.data as unknown as ExpertAvailability[];

// //       const startOfTodayForFilter = new Date();
// //       startOfTodayForFilter.setHours(0, 0, 0, 0);

// //       const processedData: ExpertAvailability[] = dataFromApi
// //         .map(rawItem => ({
// //           ...rawItem,
// //           date: new Date(rawItem.date)
// //         }))
// //         .filter(processedItem => {
// //           if (isNaN(processedItem.date.getTime())) {
// //             console.warn(`Invalid date string received from API: ${processedItem.date}`);
// //             return false;
// //           }
// //           return processedItem.date.getTime() >= startOfTodayForFilter.getTime();
// //         });
// //       setAvailableDatesWithHours(processedData);
// //     } catch (error: any) {
// //       Alert.alert('Failed to fetch availability', error.message);
// //     } finally {
// //       setLoading(false);
// //     }
// //   }, [token, expertId]);

// //   useEffect(() => {
// //     fetchAvailability();
// //   }, [fetchAvailability]);

// //   const fetchAutoMessages = async () => {
// //     if (expertId) {
// //       const result = await GetExpertAutoMessagesById(expertId);
// //       setAutoMessages(result);
// //     }
// //   };

// //   useEffect(() => {
// //     fetchAutoMessages();
// //   }, [expertId]);

// //   const generateAvailableHours = useCallback(
// //     (availabilityItem: ExpertAvailability, duration: number): string[] => {
// //       if (!availabilityItem || !availabilityItem.availableHours) return [];

// //       const validHours: string[] = [];
// //       const itemDateString = format(availabilityItem.date, 'yyyy-MM-dd');
// //       const todayFormattedString = format(new Date(), 'yyyy-MM-dd');

// //       availabilityItem.availableHours.forEach(timeRange => {
// //         const [startStr, endStr] = timeRange.split(' - ');
// //         const slotStartTime = parse(startStr, 'HH:mm', new Date());
// //         const slotEndTime = parse(endStr, 'HH:mm', new Date());
// //         const totalMinutes = (slotEndTime.getTime() - slotStartTime.getTime()) / (1000 * 60);

// //         if (totalMinutes >= duration) {
// //           let currentTime = new Date(slotStartTime);

// //           if (itemDateString === todayFormattedString) {
// //             const now = new Date();
// //             if (currentTime.getTime() < now.getTime()) {
// //               const adjustedStartTimeForToday = new Date(now);
// //               const roundedMinutes = Math.ceil(now.getMinutes() / 15) * 15;
// //               adjustedStartTimeForToday.setMinutes(roundedMinutes, 0, 0);
// //               if (adjustedStartTimeForToday.getTime() < slotEndTime.getTime()) {
// //                 currentTime = adjustedStartTimeForToday.getTime() > slotStartTime.getTime() ? adjustedStartTimeForToday : new Date(slotStartTime);
// //               } else {
// //                 return;
// //               }
// //             }
// //           }
// //           if (currentTime.getTime() < slotStartTime.getTime()) {
// //             currentTime = new Date(slotStartTime);
// //           }
// //           while (currentTime.getTime() + duration * 60000 <= slotEndTime.getTime()) {
// //             const newEndTime = new Date(currentTime.getTime() + duration * 60000);
// //             validHours.push(`${format(currentTime, 'HH:mm')} - ${format(newEndTime, 'HH:mm')}`);
// //             currentTime = new Date(currentTime.getTime() + 15 * 60000);
// //           }
// //         }
// //       });
// //       return [...new Set(validHours)].sort();
// //     },
// //     []
// //   );

// //   useEffect(() => {
// //     const updatedMarkedDates = availableDatesWithHours.reduce((acc, item) => {
// //       const dateString = format(item.date, 'yyyy-MM-dd');
// //       const validHours = generateAvailableHours(item, selectedDuration as number);
// //       if (validHours.length > 0) {
// //         acc[dateString] = { marked: true, dotColor: '#FF7F50' }; // Orange dot for available dates
// //       }
// //       return acc;
// //     }, {} as Record<string, any>);
// //     setMarkedDates(updatedMarkedDates);

// //     if (selectedDate) {
// //       const selectedDateString = format(selectedDate, 'yyyy-MM-dd');
// //       const selectedDayEntry = availableDatesWithHours.find(item =>
// //         format(item.date, 'yyyy-MM-dd') === selectedDateString
// //       );
// //       const generatedHours = selectedDayEntry ? generateAvailableHours(selectedDayEntry, selectedDuration as number) : [];
// //       setAvailableHours(generatedHours);
// //       setSelectedHour('');
// //     } else {
// //       setAvailableHours([]);
// //       setSelectedHour('');
// //     }
// //   }, [selectedDate, selectedDuration, availableDatesWithHours, generateAvailableHours]);

// //   const handleConfirm = useCallback(async () => {
// //     if (!expertId || !token || !userId || !selectedHour || !selectedDate) {
// //       Alert.alert('Missing Information', 'Please ensure all details are selected.');
// //       return;
// //     }
// //     setConfirmLoading(true);
// //     const [start, end] = selectedHour.split(' - ');
// //     const payload: SimulationPayload = {
// //       userId: userId,
// //       expertId: expertId,
// //       date: format(selectedDate, 'yyyy-MM-dd'),
// //       startTime: start,
// //       endTime: end,
// //       status: 'scheduled',
// //       categoryId: categoryId,
// //       duration: selectedDuration as number,
// //       simulation: simulation._id
// //     };
// //     try {
// //       await bookSimulation(payload, token);
// //       await fetchAvailability();
// //       const summary = `\n        Field: ${simulation.professionalField.name}\n        ${simulation.price ? `Price: $${simulation.price}` : simulation.pricing && selectedDuration ? `Price: $${simulation.pricing[selectedDuration]}` : ''}\n        Date: ${format(selectedDate, 'EEE, MMM dd, HH:mm')}\n        Time: ${selectedHour}\n        Duration: ${selectedDuration} minutes\n      `;
// //       Alert.alert(
// //         'Your Simulation is Scheduled!',
// //         summary,
// //         [
// //           {
// //             text: 'OK',
// //             onPress: () => {
// //               setSelectedDate(null);
// //               setSelectedHour('');
// //               router.push('/'); 
// //             },
// //           },
// //         ],
// //         { cancelable: false }
// //       );
// //     } catch (error: any) {
// //       console.error('Failed to save appointment:', error.response ? error.response.data : error.message);
// //       Alert.alert('Failed to save appointment', error.response?.data?.message || error.message);
// //     } finally {
// //       setConfirmLoading(false);
// //     }
// //   }, [selectedDate, selectedHour, selectedDuration, token, userId, expertId, simulation, router, fetchAvailability, categoryId]); // Added router to dependency array

// //   // Check if expert is not available at all (no availableDatesWithHours for the next 60 days)
// //   const noAvailability =
// //     selectedDuration &&
// //     availableDatesWithHours.filter(item => generateAvailableHours(item, selectedDuration as number).length > 0).length === 0;

// //   // Get the autoMessage for no availability from fetched autoMessages
// //   const noAvailabilityMessage = autoMessages?.noAvailability?.enabled
// //     ? autoMessages.noAvailability.message || 'This expert is currently unavailable.'
// //     : 'Expert is not available at the moment.';

// //   if (noAvailability) {
// //     return (
// //       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F0F2F5', padding: 24 }}>
// //         <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 32, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 5, alignItems: 'center' }}>
// //           <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FF7F50', marginBottom: 16, textAlign: 'center' }}>
// //             {noAvailabilityMessage}
// //           </Text>
// //           <TouchableOpacity
// //             style={{ backgroundColor: '#FF7F50', paddingHorizontal: 32, paddingVertical: 14, borderRadius: 10, marginTop: 16 }}
// //             onPress={() => router.push('/')}
// //           >
// //             <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>Go to Home</Text>
// //           </TouchableOpacity>
// //         </View>
// //       </View>
// //     );
// //   }

// //   if (loading) {
// //     return (
// //       <View style={styles.loadingContainer}>
// //         <ActivityIndicator size="large" color="#FF7F50" />
// //       </View>
// //     );
// //   }

// //   return (
// //     <ScrollView style={styles.container}>
// //       <Text style={styles.title}>Schedule Your Simulation</Text>
// //       <View style={styles.card}>
// //         <Text style={styles.cardTitle}>Simulation Details</Text>
// //         <Text style={styles.cardText}>Field: {simulation.professionalField.name}</Text>
// //         <Text style={styles.cardText}>Rating: {simulation.avgRate.toFixed(1)}/5</Text>
// //       </View>

// //       <Text style={styles.sectionTitle}>Select Simulation Duration</Text>
// //       <View style={styles.durationContainer}>
// //         {[30, 45, 60].map((duration) => (
// //           <TouchableOpacity
// //             key={duration}
// //             style={[
// //               styles.durationButton,
// //               selectedDuration === duration && styles.selectedDurationButton,
// //             ]}
// //             onPress={() => setSelectedDuration(duration)}
// //           >
// //             <Text
// //               style={[
// //                 styles.durationText,
// //                 selectedDuration === duration && styles.selectedDurationText,
// //               ]}
// //             >
// //               {duration} minutes
// //             </Text>
// //           </TouchableOpacity>
// //         ))}
// //       </View>

// //       {selectedDuration && (
// //         <>
// //           <Text style={styles.sectionTitle}>Select Date</Text>
// //           <Calendar
// //             minDate={todayStringForCalendar}
// //             markedDates={{
// //               ...Object.fromEntries(
// //                 availableDatesWithHours.map(item => [
// //                   format(item.date, 'yyyy-MM-dd'),
// //                   { marked: true, dotColor: '#FF7F50' }
// //                 ])
// //               ),
// //               ...Object.fromEntries(
// //                 (() => {
// //                   const allDates = [];
// //                   const start = new Date();
// //                   for (let i = 0; i < 60; i++) {
// //                     const d = new Date(start);
// //                     d.setDate(d.getDate() + i);
// //                     allDates.push(format(d, 'yyyy-MM-dd'));
// //                   }
// //                   return allDates
// //                     .filter(dateStr => !availableDatesWithHours.some(item => format(item.date, 'yyyy-MM-dd') === dateStr))
// //                     .map(dateStr => [dateStr, { disabled: true, disableTouchEvent: true, marked: false }]);
// //                 })()
// //               ),
// //               ...(selectedDate && {
// //                 [format(selectedDate, 'yyyy-MM-dd')]: {
// //                   selected: true,
// //                   selectedColor: '#FF7F50', // Orange selected date
// //                   marked: true,
// //                   dotColor: 'white', // White dot for selected date
// //                 },
// //               }),
// //             }}
// //             onDayPress={(day: { dateString: string }) => {
// //               if (availableDatesWithHours.some(item => format(item.date, 'yyyy-MM-dd') === day.dateString)) {
// //                 setSelectedDate(new Date(day.dateString + 'T00:00:00'));
// //                 setSelectedHour('');
// //               }
// //             }}
// //             theme={{
// //               selectedDayBackgroundColor: '#FF7F50', // Orange selected date background
// //               selectedDayTextColor: 'white',
// //               todayTextColor: '#FF4500', // Brighter orange for today
// //               arrowColor: '#FF7F50', // Orange arrows
// //               // disabledDayTextColor: '#BDBDBD',
// //               calendarBackground: '#F8F8F8', // Light gray background for calendar
// //               textSectionTitleColor: '#606060', // Darker gray for month titles
// //               dayTextColor: '#333333',
// //               monthTextColor: '#333333',
// //               textMonthFontWeight: 'bold',
// //               textDayHeaderFontWeight: 'bold',
// //             }}
// //           />
// //         </>
// //       )}

// //       {selectedDuration && selectedDate && (
// //         <View style={styles.timeSelectionWrapper}>
// //           <Text style={styles.sectionTitle}>Select Time</Text>
// //           <View style={styles.pickerContainer}>
// //             <Picker
// //               selectedValue={selectedHour}
// //               onValueChange={itemValue => {
// //                 setSelectedHour(itemValue);
// //               }}
// //               style={styles.picker}
// //               itemStyle={styles.pickerItem}
// //               dropdownIconColor="#FF7F50" // Orange dropdown icon
// //             >
// //               <Picker.Item label="-- Select time --" value="" />
// //               {(() => {
// //                 const selectedDayEntry = availableDatesWithHours.find(item =>
// //                   format(item.date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
// //                 );
// //                 if (!selectedDayEntry) return null;
// //                 const slots: string[] = generateAvailableHours(selectedDayEntry, selectedDuration);
// //                 return slots.map(hour => (
// //                   <Picker.Item label={hour} value={hour} key={hour} />
// //                 ));
// //               })()}
// //             </Picker>
// //           </View>
// //           {availableHours.length === 0 && (
// //             <Text style={styles.noHoursMessage}>
// //               No available hours for the selected duration on this date.
// //             </Text>
// //           )}
// //         </View>
// //       )}

// //       {selectedDuration && selectedHour && (
// //         <Text style={styles.priceText}>
// //           Price: {simulation.pricing && simulation.pricing[selectedDuration] ? simulation.pricing[selectedDuration] : simulation.price} ₪
// //         </Text>
// //       )}

// //       <TouchableOpacity
// //         onPress={handleConfirm}
// //         disabled={!selectedHour || confirmLoading}
// //         style={[
// //           styles.confirmButton,
// //           (!selectedHour || confirmLoading) && styles.disabledConfirmButton // Applied new disabled style
// //         ]}
// //       >
// //         {confirmLoading ? (
// //           <ActivityIndicator size="small" color="#fff" />
// //         ) : (
// //           <Text style={styles.confirmButtonText}>Confirm Booking</Text>
// //         )}
// //       </TouchableOpacity>
// //     </ScrollView>
// //   );
// // };

// // const styles = StyleSheet.create({
// //   container: {
// //     flexGrow: 1, // Make sure ScrollView takes full height
// //     paddingVertical: 20,
// //     paddingHorizontal: 16,
// //     backgroundColor: '#F0F2F5', // Light gray background for the entire screen
// //   },
// //   title: {
// //     fontSize: 26,
// //     fontWeight: 'bold',
// //     textAlign: 'center',
// //     marginBottom: 25,
// //     color: '#FF7F50', // Orange
// //   },
// //   sectionTitle: {
// //     fontSize: 20,
// //     fontWeight: '700',
// //     marginTop: 20,
// //     marginBottom: 15,
// //     color: '#333',
// //     textAlign: 'center', // Centered section titles
// //   },
// //   card: {
// //     backgroundColor: '#FFFFFF',
// //     borderRadius: 12,
// //     padding: 20,
// //     marginBottom: 20,
// //     shadowColor: '#000',
// //     shadowOffset: { width: 0, height: 2 },
// //     shadowOpacity: 0.1,
// //     shadowRadius: 8,
// //     elevation: 5,
// //   },
// //   cardTitle: {
// //     fontSize: 20,
// //     fontWeight: 'bold',
// //     marginBottom: 10,
// //     color: '#555',
// //     textAlign: 'center',
// //   },
// //   cardText: {
// //     fontSize: 16,
// //     marginBottom: 5,
// //     color: '#666',
// //     textAlign: 'center',
// //   },
// //   durationContainer: {
// //     flexDirection: 'row',
// //     justifyContent: 'center', // Center duration buttons
// //     marginBottom: 20,
// //     flexWrap: 'wrap', // Allow buttons to wrap
// //   },
// //   durationButton: {
// //     paddingHorizontal: 20,
// //     paddingVertical: 12,
// //     marginHorizontal: 5,
// //     marginBottom: 10,
// //     borderRadius: 25, // More rounded for modern look
// //     borderWidth: 1,
// //     backgroundColor: '#fff',
// //     borderColor: '#D3D3D3', // Lighter gray border
// //   },
// //   selectedDurationButton: {
// //     backgroundColor: '#FF7F50',
// //     borderColor: '#FF6347',
// //   },
// //   durationText: {
// //     fontSize: 15,
// //     fontWeight: '600',
// //     color: '#555',
// //   },
// //   selectedDurationText: {
// //     color: 'white',
// //   },
// //   timeSelectionWrapper: {
// //     backgroundColor: '#FFFFFF',
// //     borderRadius: 12,
// //     padding: 15,
// //     marginTop: 20,
// //     shadowColor: '#000',
// //     shadowOffset: { width: 0, height: 2 },
// //     shadowOpacity: 0.1,
// //     shadowRadius: 8,
// //     elevation: 5,
// //   },
// //   pickerContainer: {
// //     borderWidth: 1,
// //     borderColor: '#D3D3D3',
// //     borderRadius: 10,
// //     overflow: 'hidden',
// //     backgroundColor: '#fff',
// //     marginBottom: 10,
// //   },
// //   picker: {
// //     height: 50,
// //     width: '100%',
// //   },
// //   pickerItem: {
// //     fontSize: 16,
// //     color: '#333',
// //   },
// //   priceText: {
// //     fontSize: 18,
// //     fontWeight: '700',
// //     color: '#4CAF50',
// //     textAlign: 'center',
// //     marginTop: 20,
// //     marginBottom: 20,
// //     paddingVertical: 10,
// //     backgroundColor: '#E8F5E9',
// //     borderRadius: 8,
// //     marginHorizontal: 20,
// //   },
// //   confirmButton: {
// //     backgroundColor: '#FF7F50',
// //     paddingHorizontal: 25,
// //     paddingVertical: 14,
// //     borderRadius: 10,
// //     alignSelf: 'center',
// //     marginTop: 20,
// //     marginBottom: 30,
// //     minWidth: 200,
// //     alignItems: 'center',
// //     justifyContent: 'center',
// //     shadowColor: '#FF7F50',
// //     shadowOffset: { width: 0, height: 4 },
// //     shadowOpacity: 0.3,
// //     shadowRadius: 6,
// //     elevation: 8,
// //   },
// //   // Removed confirmButtonDisabled
// //   confirmButtonText: {
// //     color: '#fff',
// //     fontWeight: '700',
// //     fontSize: 18,
// //   },
// //   noHoursMessage: {
// //     color: '#D32F2F',
// //     fontWeight: '500',
// //     marginTop: 10,
// //     textAlign: 'center',
// //     paddingVertical: 8,
// //     backgroundColor: '#FFEBEE',
// //     borderRadius: 8,
// //   },
// //   loadingContainer: {
// //     flex: 1,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     backgroundColor: '#F0F2F5',
// //   },
// //   disabledConfirmButton: {
// //     backgroundColor: '#D3D3D3',
// //     shadowOpacity: 0.1,
// //     elevation: 2,
// //   },
// // });

// // export default ExpertCalendarUI;
// // import React, { useState, useEffect, useCallback, useMemo } from 'react';
// // import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert, Modal, Dimensions } from 'react-native';
// // import { Picker } from '@react-native-picker/picker';
// // import { Calendar } from 'react-native-calendars';
// // import { parse, format } from 'date-fns';
// // import { useSelector } from 'react-redux';
// // import { useNavigation, useRoute } from '@react-navigation/native';
// // import { RootState } from '@/api/store';
// // import { fetchExpertAvailability, bookSimulation } from '../../api/redux/services/CreateSimulationServer';
// // import { Simulation, ExpertAvailability, SimulationPayload, RouteParams } from '../../types/createSimulationTypas';
// // import { useLocalSearchParams } from 'expo-router';
// // import { useRouter } from 'expo-router';
// // import { GetExpertAutoMessagesById } from '../../api/redux/services/ExpertService';

// // const ExpertCalendarUI: React.FC = () => {
// //   const params = useLocalSearchParams();
// //   const router = useRouter();
// //   const route = useRoute<any>();
// //   const navigation = useNavigation();
// //   const { simulation, userId, expertId, categoryId } = {
// //     simulation: JSON.parse(params.simulation as string),
// //     userId: params.userId as string,
// //     expertId: params.expertId as string,
// //     categoryId: params.categoryId as string
// //   };
// //   const token = useSelector((state: RootState) => state.user?.token);

// //   const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
// //   const [selectedDate, setSelectedDate] = useState<Date | null>(null);
// //   const [selectedHour, setSelectedHour] = useState<string>('');
// //   const [availableDatesWithHours, setAvailableDatesWithHours] = useState<ExpertAvailability[]>([]);
// //   const [availableHours, setAvailableHours] = useState<string[]>([]);
// //   const [loading, setLoading] = useState(true);
// //   const [confirmLoading, setConfirmLoading] = useState(false);
// //   const [markedDates, setMarkedDates] = useState<Record<string, any>>({});
// //   const [autoMessages, setAutoMessages] = useState<any>(null);

// //   const todayStringForCalendar = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

// //   const fetchAvailability = useCallback(async () => {
// //     if (!expertId || !token) {
// //       setLoading(false);
// //       return;
// //     }
// //     try {
// //       const data = await fetchExpertAvailability(expertId, token);
// //       const dataFromApi = data.data as unknown as ExpertAvailability[];
// //       const startOfTodayForFilter = new Date();
// //       startOfTodayForFilter.setHours(0, 0, 0, 0);
// //       const processedData = dataFromApi
// //         .map(rawItem => ({ ...rawItem, date: new Date(rawItem.date) }))
// //         .filter(item => !isNaN(item.date.getTime()) && item.date.getTime() >= startOfTodayForFilter.getTime());
// //       setAvailableDatesWithHours(processedData);
// //     } catch (error: any) {
// //       Alert.alert('Failed to fetch availability', error.message);
// //     } finally {
// //       setLoading(false);
// //     }
// //   }, [token, expertId]);

// //   useEffect(() => {
// //     fetchAvailability();
// //   }, [fetchAvailability]);

// //   const fetchAutoMessages = async () => {
// //     if (expertId) {
// //       const result = await GetExpertAutoMessagesById(expertId);
// //       setAutoMessages(result);
// //     }
// //   };

// //   useEffect(() => {
// //     fetchAutoMessages();
// //   }, [expertId]);

// //   const generateAvailableHours = useCallback((availabilityItem: ExpertAvailability, duration: number): string[] => {
// //     if (!availabilityItem?.availableHours) return [];
// //     const validHours: string[] = [];
// //     const itemDateString = format(availabilityItem.date, 'yyyy-MM-dd');
// //     const todayFormattedString = format(new Date(), 'yyyy-MM-dd');
// //     availabilityItem.availableHours.forEach(timeRange => {
// //       const [startStr, endStr] = timeRange.split(' - ');
// //       const slotStartTime = parse(startStr, 'HH:mm', new Date());
// //       const slotEndTime = parse(endStr, 'HH:mm', new Date());
// //       const totalMinutes = (slotEndTime.getTime() - slotStartTime.getTime()) / (1000 * 60);
// //       if (totalMinutes >= duration) {
// //         let currentTime = new Date(slotStartTime);
// //         if (itemDateString === todayFormattedString) {
// //           const now = new Date();
// //           if (currentTime < now) {
// //             const adjustedStart = new Date(now);
// //             const roundedMinutes = Math.ceil(now.getMinutes() / 15) * 15;
// //             adjustedStart.setMinutes(roundedMinutes, 0, 0);
// //             currentTime = adjustedStart > slotStartTime ? adjustedStart : slotStartTime;
// //           }
// //         }
// //         while (currentTime.getTime() + duration * 60000 <= slotEndTime.getTime()) {
// //           const newEndTime = new Date(currentTime.getTime() + duration * 60000);
// //           validHours.push(`${format(currentTime, 'HH:mm')} - ${format(newEndTime, 'HH:mm')}`);
// //           currentTime.setTime(currentTime.getTime() + 15 * 60000);
// //         }
// //       }
// //     });
// //     return validHours.sort();
// //   }, []);

// //   useEffect(() => {
// //     if (selectedDate && selectedDuration) {
// //       const selectedDateString = format(selectedDate, 'yyyy-MM-dd');
// //       const selectedDayEntry = availableDatesWithHours.find(item => format(item.date, 'yyyy-MM-dd') === selectedDateString);
// //       if (selectedDayEntry) {
// //         const hours = generateAvailableHours(selectedDayEntry, selectedDuration);
// //         setAvailableHours(hours);
// //         if (hours.length === 0) setSelectedHour(''); // איפוס שעה אם אין זמינות
// //       } else {
// //         setAvailableHours([]);
// //         setSelectedHour('');
// //       }
// //     }
// //   }, [selectedDate, selectedDuration, availableDatesWithHours, generateAvailableHours]);

// //   useEffect(() => {
// //     const updatedMarkedDates = availableDatesWithHours.reduce((acc, item) => {
// //       const dateString = format(item.date, 'yyyy-MM-dd');
// //       const validHours = generateAvailableHours(item, selectedDuration || 30);
// //       if (validHours.length > 0) acc[dateString] = { marked: true, dotColor: '#FF0000' };
// //       return acc;
// //     }, {} as Record<string, any>);
// //     setMarkedDates(updatedMarkedDates);
// //   }, [selectedDuration, availableDatesWithHours, generateAvailableHours]);

// //   const handleConfirm = useCallback(async () => {
// //     if (!expertId || !token || !userId || !selectedHour || !selectedDate) {
// //       Alert.alert('Missing Information', 'Please ensure all details are selected.');
// //       return;
// //     }
// //     setConfirmLoading(true);
// //     const [start, end] = selectedHour.split(' - ');
// //     const payload: SimulationPayload = {
// //       userId, expertId, date: format(selectedDate, 'yyyy-MM-dd'), startTime: start, endTime: end,
// //       status: 'scheduled', categoryId, duration: selectedDuration || 30, simulation: simulation._id
// //     };
// //     try {
// //       await bookSimulation(payload, token);
// //       await fetchAvailability();
// //       const summary = `\nField: ${simulation.professionalField.name}\n${simulation.price ? `Price: $${simulation.price}` : simulation.pricing && selectedDuration ? `Price: $${simulation.pricing[selectedDuration]}` : ''}\nDate: ${format(selectedDate, 'EEE, MMM dd, HH:mm')}\nTime: ${selectedHour}\nDuration: ${selectedDuration || 30} minutes\n`;
// //       Alert.alert('Your Simulation is Scheduled!', summary, [{ text: 'OK', onPress: () => { setSelectedDate(null); setSelectedHour(''); } }], { cancelable: false });
// //     } catch (error: any) {
// //       Alert.alert('Failed to save appointment', error.response?.data?.message || error.message);
// //     } finally {
// //       setConfirmLoading(false);
// //     }
// //   }, [selectedDate, selectedHour, selectedDuration, token, userId, expertId, simulation, fetchAvailability, categoryId]);

// //   const noAvailability = selectedDuration && availableDatesWithHours.filter(item => generateAvailableHours(item, selectedDuration).length > 0).length === 0;
// //   const noAvailabilityMessage = autoMessages?.noAvailability?.enabled ? autoMessages.noAvailability.message || 'This expert is currently unavailable.' : 'Expert is not available at the moment.';

// //   if (noAvailability) {
// //     return (
// //       <View style={styles.noAvailabilityContainer}>
// //         <Text style={styles.noAvailabilityText}>{noAvailabilityMessage}</Text>
// //         <TouchableOpacity style={styles.goHomeButton} onPress={() => router.push('/')}>
// //           <Text style={styles.goHomeButtonText}>Go to Home</Text>
// //         </TouchableOpacity>
// //       </View>
// //     );
// //   }

// //   if (loading) {
// //     return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#FF0000" /></View>;
// //   }

// //   return (
// //     <View style={styles.container}>
// //       <ScrollView contentContainerStyle={styles.contentContainer}>
// //         <Text style={styles.title}>Schedule Your Simulation</Text>
// //         <View style={styles.card}>
// //           <Text style={styles.cardTitle}>Simulation Details</Text>
// //           <Text style={styles.cardText}>Field: {simulation.professionalField.name}</Text>
// //           <Text style={styles.cardText}>Rating: {simulation.avgRate?.toFixed(1) || 'N/A'}/5</Text>
// //         </View>

// //         <Text style={styles.sectionTitle}>Select Duration & Date</Text>
// //         <View style={styles.durationContainer}>
// //           {[30, 45, 60].map((duration) => (
// //             <TouchableOpacity
// //               key={duration}
// //               style={[styles.durationButton, selectedDuration === duration && styles.selectedDurationButton]}
// //               onPress={() => setSelectedDuration(duration)}
// //             >
// //               <Text style={[styles.durationText, selectedDuration === duration && styles.selectedDurationText]}>
// //                 {duration} min
// //               </Text>
// //             </TouchableOpacity>
// //           ))}
// //         </View>
// //         <Calendar
// //           minDate={todayStringForCalendar}
// //           markedDates={{
// //             ...Object.fromEntries(availableDatesWithHours.map(item => [format(item.date, 'yyyy-MM-dd'), { marked: true, dotColor: '#FF0000' }])),
// //             ...(selectedDate && { [format(selectedDate, 'yyyy-MM-dd')]: { selected: true, selectedColor: '#FF0000', marked: true, dotColor: 'white' } }),
// //           }}
// //           onDayPress={(day) => availableDatesWithHours.some(item => format(item.date, 'yyyy-MM-dd') === day.dateString) && setSelectedDate(new Date(day.dateString + 'T00:00:00'))}
// //           theme={{ selectedDayBackgroundColor: '#FF0000', selectedDayTextColor: 'white', todayTextColor: '#FF0000', arrowColor: '#FF0000', calendarBackground: '#FFFFFF', textSectionTitleColor: '#424242', dayTextColor: '#333', monthTextColor: '#333', textMonthFontWeight: 'bold', textDayHeaderFontWeight: 'bold' }}
// //           style={styles.calendar}
// //         />

// //         {selectedDate && selectedDuration && (
// //           <>
// //             <Text style={styles.sectionTitle}>Select Time</Text>
// //             <View style={styles.pickerContainer}>
// //               <Picker
// //                 selectedValue={selectedHour}
// //                 onValueChange={setSelectedHour}
// //                 style={styles.picker}
// //                 dropdownIconColor="#FF0000"
// //               >
// //                 <Picker.Item label="Select time" value="" />
// //                 {availableHours.map(hour => (
// //                   <Picker.Item key={hour} label={hour} value={hour} />
// //                 ))}
// //               </Picker>
// //             </View>
// //             {availableHours.length === 0 && <Text style={styles.noHoursMessage}>No available hours for this date.</Text>}
// //             {selectedHour && (
// //               <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
// //                 <Text style={styles.confirmButtonText}>Confirm</Text>
// //               </TouchableOpacity>
// //             )}
// //           </>
// //         )}
// //       </ScrollView>

// //       <Modal
// //         transparent={true}
// //         visible={confirmLoading}
// //         animationType="fade"
// //         onRequestClose={() => setConfirmLoading(false)}
// //       >
// //         <View style={styles.modalContainer}>
// //           <View style={styles.loadingOverlay}>
// //             <ActivityIndicator size="large" color="#FF0000" style={styles.loadingIndicator} />
// //           </View>
// //         </View>
// //       </Modal>
// //     </View>
// //   );
// // };

// // const styles = StyleSheet.create({
// //   container: { flex: 1, backgroundColor: '#F9FAFB' },
// //   contentContainer: { paddingVertical: 20, paddingHorizontal: 15, alignItems: 'stretch' },
// //   title: { fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 20, color: '#1E1E1E', fontFamily: 'sans-serif' },
// //   sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10, color: '#424242', textAlign: 'center', fontFamily: 'sans-serif' },
// //   card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 15, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
// //   cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10, color: '#424242', textAlign: 'center', fontFamily: 'sans-serif' },
// //   cardText: { fontSize: 14, color: '#757575', textAlign: 'center', fontFamily: 'sans-serif' },
// //   durationContainer: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 15 },
// //   durationButton: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 20, borderWidth: 1, borderColor: '#E0E0E0', backgroundColor: '#FFFFFF', elevation: 1 },
// //   selectedDurationButton: { backgroundColor: '#FF0000', borderColor: '#FF0000', elevation: 2 },
// //   durationText: { fontSize: 14, fontWeight: '500', color: '#424242', textAlign: 'center', fontFamily: 'sans-serif' },
// //   selectedDurationText: { color: '#FFFFFF' },
// //   calendar: { marginBottom: 15, borderRadius: 10, overflow: 'hidden', elevation: 2 },
// //   pickerContainer: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, marginBottom: 15, backgroundColor: '#FFFFFF', elevation: 1 },
// //   picker: { height: 50, width: '100%' },
// //   noHoursMessage: { color: '#D32F2F', fontSize: 14, textAlign: 'center', paddingVertical: 5, backgroundColor: '#FFEDEE', borderRadius: 8, marginBottom: 15 },
// //   confirmButton: { backgroundColor: '#4CAF50', paddingVertical: 12, borderRadius: 10, alignItems: 'center', width: '100%', marginTop: 15, elevation: 2, shadowColor: '#4CAF50', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2 },
// //   confirmButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14, fontFamily: 'sans-serif' },
// //   modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)' },
// //   loadingOverlay: { backgroundColor: 'white', padding: 20, borderRadius: 15, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4 },
// //   loadingIndicator: { transform: [{ scale: 1.5 }] },
// //   loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
// //   noAvailabilityContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB', padding: 20 },
// //   noAvailabilityText: { fontSize: 16, fontWeight: '600', color: '#FF0000', textAlign: 'center', fontFamily: 'sans-serif' },
// //   goHomeButton: { backgroundColor: '#FF0000', paddingVertical: 10, borderRadius: 10, alignItems: 'center', marginTop: 15, elevation: 2, shadowColor: '#FF0000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2 },
// //   goHomeButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14, fontFamily: 'sans-serif' },
// // });

// // export default ExpertCalendarUI;
// import React, { useState, useEffect, useCallback, useMemo } from 'react';
// import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert, Modal } from 'react-native';
// import { Picker } from '@react-native-picker/picker';
// import { Calendar } from 'react-native-calendars';
// import { parse, format } from 'date-fns';
// import { useSelector } from 'react-redux';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import { RootState } from '@/api/store';
// import { fetchExpertAvailability, bookSimulation } from '../../api/redux/services/CreateSimulationServer';
// import { Simulation, ExpertAvailability, SimulationPayload } from '../../types/createSimulationTypas';
// import { useLocalSearchParams } from 'expo-router';
// import { useRouter } from 'expo-router';
// import { GetExpertAutoMessagesById } from '../../api/redux/services/ExpertService';

// const ExpertCalendarUI: React.FC = () => {
//   const params = useLocalSearchParams();
//   const router = useRouter();
//   const route = useRoute<any>();
//   const navigation = useNavigation();
//   const { simulation, userId, expertId, categoryId } = {
//     simulation: JSON.parse(params.simulation as string),
//     userId: params.userId as string,
//     expertId: params.expertId as string,
//     categoryId: params.categoryId as string
//   };
//   const token = useSelector((state: RootState) => state.user?.token);

//   const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
//   const [selectedDate, setSelectedDate] = useState<Date | null>(null);
//   const [selectedHour, setSelectedHour] = useState<string>('');
//   const [availableDatesWithHours, setAvailableDatesWithHours] = useState<ExpertAvailability[]>([]);
//   const [availableHours, setAvailableHours] = useState<string[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [confirmLoading, setConfirmLoading] = useState(false);
//   const [markedDates, setMarkedDates] = useState<Record<string, any>>({});
//   const [autoMessages, setAutoMessages] = useState<any>(null);

//   const todayStringForCalendar = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

//   const fetchAvailability = useCallback(async () => {
//     if (!expertId || !token) {
//       setLoading(false);
//       return;
//     }
//     try {
//       const data = await fetchExpertAvailability(expertId, token);
//       const dataFromApi = data.data as unknown as ExpertAvailability[];
//       const startOfTodayForFilter = new Date();
//       startOfTodayForFilter.setHours(0, 0, 0, 0);
//       const processedData = dataFromApi
//         .map(rawItem => ({ ...rawItem, date: new Date(rawItem.date) }))
//         .filter(item => !isNaN(item.date.getTime()) && item.date.getTime() >= startOfTodayForFilter.getTime());
//       setAvailableDatesWithHours(processedData);
//     } catch (error: any) {
//       Alert.alert('Failed to fetch availability', error.message);
//     } finally {
//       setLoading(false);
//     }
//   }, [token, expertId]);

//   useEffect(() => {
//     fetchAvailability();
//   }, [fetchAvailability]);

//   const fetchAutoMessages = async () => {
//     if (expertId) {
//       const result = await GetExpertAutoMessagesById(expertId);
//       setAutoMessages(result);
//     }
//   };

//   useEffect(() => {
//     fetchAutoMessages();
//   }, [expertId]);

//   const generateAvailableHours = useCallback((availabilityItem: ExpertAvailability, duration: number): string[] => {
//     if (!availabilityItem?.availableHours) return [];
//     const validHours: string[] = [];
//     const itemDateString = format(availabilityItem.date, 'yyyy-MM-dd');
//     const todayFormattedString = format(new Date(), 'yyyy-MM-dd');
//     availabilityItem.availableHours.forEach(timeRange => {
//       const [startStr, endStr] = timeRange.split(' - ');
//       const slotStartTime = parse(startStr, 'HH:mm', new Date());
//       const slotEndTime = parse(endStr, 'HH:mm', new Date());
//       const totalMinutes = (slotEndTime.getTime() - slotStartTime.getTime()) / (1000 * 60);
//       if (totalMinutes >= duration) {
//         let currentTime = new Date(slotStartTime);
//         if (itemDateString === todayFormattedString) {
//           const now = new Date();
//           if (currentTime < now) {
//             const adjustedStart = new Date(now);
//             const roundedMinutes = Math.ceil(now.getMinutes() / 15) * 15;
//             adjustedStart.setMinutes(roundedMinutes, 0, 0);
//             currentTime = adjustedStart > slotStartTime ? adjustedStart : slotStartTime;
//           }
//         }
//         while (currentTime.getTime() + duration * 60000 <= slotEndTime.getTime()) {
//           const newEndTime = new Date(currentTime.getTime() + duration * 60000);
//           validHours.push(`${format(currentTime, 'HH:mm')} - ${format(newEndTime, 'HH:mm')}`);
//           currentTime.setTime(currentTime.getTime() + 15 * 60000);
//         }
//       }
//     });
//     return validHours.sort();
//   }, []);

//   useEffect(() => {
//     if (selectedDate && selectedDuration) {
//       const selectedDateString = format(selectedDate, 'yyyy-MM-dd');
//       const selectedDayEntry = availableDatesWithHours.find(item => format(item.date, 'yyyy-MM-dd') === selectedDateString);
//       if (selectedDayEntry) {
//         const hours = generateAvailableHours(selectedDayEntry, selectedDuration);
//         setAvailableHours(hours);
//         if (hours.length === 0) setSelectedHour('');
//       } else {
//         setAvailableHours([]);
//         setSelectedHour('');
//       }
//     }
//   }, [selectedDate, selectedDuration, availableDatesWithHours, generateAvailableHours]);

//   useEffect(() => {
//     const updatedMarkedDates = availableDatesWithHours.reduce((acc, item) => {
//       const dateString = format(item.date, 'yyyy-MM-dd');
//       const validHours = generateAvailableHours(item, selectedDuration || 30);
//       if (validHours.length > 0) acc[dateString] = { marked: true, dotColor: '#FF0000' };
//       return acc;
//     }, {} as Record<string, any>);
//     setMarkedDates(updatedMarkedDates);
//   }, [selectedDuration, availableDatesWithHours, generateAvailableHours]);

//   const handleContinue = useCallback(() => {
//     if (!expertId || !token || !userId || !selectedHour || !selectedDate || !selectedDuration) {
//       Alert.alert('Missing Information', 'Please ensure all details are selected.');
//       return;
//     }
//     router.push({
//       pathname: '/screens/SimulationSummary',
//       params: {
//         selectedDate: selectedDate.toISOString(),
//         selectedHour,
//         selectedDuration: selectedDuration.toString(),
//         simulation: JSON.stringify(simulation),
//         userId,
//         expertId,
//         categoryId,
//         token,
//       },
//     });
//   }, [selectedDate, selectedHour, selectedDuration, token, userId, expertId, simulation, categoryId, router]);

//   const noAvailability = selectedDuration && availableDatesWithHours.filter(item => generateAvailableHours(item, selectedDuration).length > 0).length === 0;
//   const noAvailabilityMessage = autoMessages?.noAvailability?.enabled ? autoMessages.noAvailability.message || 'This expert is currently unavailable.' : 'Expert is not available at the moment.';

//   if (noAvailability) {
//     return (
//       <View style={styles.noAvailabilityContainer}>
//         <Text style={styles.noAvailabilityText}>{noAvailabilityMessage}</Text>
//         <TouchableOpacity style={styles.goHomeButton} onPress={() => router.push('/')}>
//           <Text style={styles.goHomeButtonText}>Go to Home</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   if (loading) {
//     return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#FF0000" /></View>;
//   }

//   return (
//     <View style={styles.container}>
//       <ScrollView contentContainerStyle={styles.contentContainer}>
//         <Text style={styles.title}>Schedule Your Simulation</Text>
//         <View style={styles.card}>
//           <Text style={styles.cardTitle}>Simulation Details</Text>
//           <Text style={styles.cardText}>Field: {simulation.professionalField.name}</Text>
//           <Text style={styles.cardText}>Rating: {simulation.avgRate?.toFixed(1) || 'N/A'}/5</Text>
//         </View>

//         <Text style={styles.sectionTitle}>Select Duration & Date</Text>
//         <View style={styles.durationContainer}>
//           {[30, 45, 60].map((duration) => (
//             <TouchableOpacity
//               key={duration}
//               style={[styles.durationButton, selectedDuration === duration && styles.selectedDurationButton]}
//               onPress={() => setSelectedDuration(duration)}
//             >
//               <Text style={[styles.durationText, selectedDuration === duration && styles.selectedDurationText]}>
//                 {duration} min
//               </Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//         <Calendar
//           minDate={todayStringForCalendar}
//           markedDates={{
//             ...Object.fromEntries(availableDatesWithHours.map(item => [format(item.date, 'yyyy-MM-dd'), { marked: true, dotColor: '#FF0000' }])),
//             ...(selectedDate && { [format(selectedDate, 'yyyy-MM-dd')]: { selected: true, selectedColor: '#FF0000', marked: true, dotColor: 'white' } }),
//           }}
//           onDayPress={(day:any) => availableDatesWithHours.some(item => format(item.date, 'yyyy-MM-dd') === day.dateString) && setSelectedDate(new Date(day.dateString + 'T00:00:00'))}
//           theme={{ selectedDayBackgroundColor: '#FF0000', selectedDayTextColor: 'white', todayTextColor: '#FF0000', arrowColor: '#FF0000', calendarBackground: '#FFFFFF', textSectionTitleColor: '#424242', dayTextColor: '#333', monthTextColor: '#333', textMonthFontWeight: 'bold', textDayHeaderFontWeight: 'bold' }}
//           style={styles.calendar}
//         />

//         {selectedDate && selectedDuration && (
//           <>
//             <Text style={styles.sectionTitle}>Select Time</Text>
//             <View style={styles.pickerContainer}>
//               <Picker
//                 selectedValue={selectedHour}
//                 onValueChange={setSelectedHour}
//                 style={styles.picker}
//                 dropdownIconColor="#FF0000"
//               >
//                 <Picker.Item label="Select time" value="" />
//                 {availableHours.map(hour => (
//                   <Picker.Item key={hour} label={hour} value={hour} />
//                 ))}
//               </Picker>
//             </View>
//             {availableHours.length === 0 && <Text style={styles.noHoursMessage}>No available hours for this date.</Text>}
//             {selectedHour && (
//               <TouchableOpacity style={styles.confirmButton} onPress={handleContinue}>
//                 <Text style={styles.confirmButtonText}>Continue</Text>
//               </TouchableOpacity>
//             )}
//           </>
//         )}
//       </ScrollView>

//       <Modal
//         transparent={true}
//         visible={confirmLoading}
//         animationType="fade"
//         onRequestClose={() => setConfirmLoading(false)}
//       >
//         <View style={styles.modalContainer}>
//           <View style={styles.loadingOverlay}>
//             <ActivityIndicator size="large" color="#FF0000" style={styles.loadingIndicator} />
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#F9FAFB' },
//   contentContainer: { paddingVertical: 20, paddingHorizontal: 15, alignItems: 'stretch' },
//   title: { fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 20, color: '#1E1E1E', fontFamily: 'sans-serif' },
//   sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10, color: '#424242', textAlign: 'center', fontFamily: 'sans-serif' },
//   card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 15, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
//   cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10, color: '#424242', textAlign: 'center', fontFamily: 'sans-serif' },
//   cardText: { fontSize: 14, color: '#757575', textAlign: 'center', fontFamily: 'sans-serif' },
//   durationContainer: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 15 },
//   durationButton: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 20, borderWidth: 1, borderColor: '#E0E0E0', backgroundColor: '#FFFFFF', elevation: 1 },
//   selectedDurationButton: { backgroundColor: '#FF0000', borderColor: '#FF0000', elevation: 2 },
//   durationText: { fontSize: 14, fontWeight: '500', color: '#424242', textAlign: 'center', fontFamily: 'sans-serif' },
//   selectedDurationText: { color: '#FFFFFF' },
//   calendar: { marginBottom: 15, borderRadius: 10, overflow: 'hidden', elevation: 2 },
//   pickerContainer: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, marginBottom: 15, backgroundColor: '#FFFFFF', elevation: 1 },
//   picker: { height: 50, width: '100%' },
//   noHoursMessage: { color: '#D32F2F', fontSize: 14, textAlign: 'center', paddingVertical: 5, backgroundColor: '#FFEDEE', borderRadius: 8, marginBottom: 15 },
//   confirmButton: { backgroundColor: '#4CAF50', paddingVertical: 12, borderRadius: 10, alignItems: 'center', width: '100%', marginTop: 15, elevation: 2, shadowColor: '#4CAF50', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2 },
//   confirmButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14, fontFamily: 'sans-serif' },
//   modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)' },
//   loadingOverlay: { backgroundColor: 'white', padding: 20, borderRadius: 15, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4 },
//   loadingIndicator: { transform: [{ scale: 1.5 }] },
//   loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
//   noAvailabilityContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB', padding: 20 },
//   noAvailabilityText: { fontSize: 16, fontWeight: '600', color: '#FF0000', textAlign: 'center', fontFamily: 'sans-serif' },
//   goHomeButton: { backgroundColor: '#FF0000', paddingVertical: 10, borderRadius: 10, alignItems: 'center', marginTop: 15, elevation: 2, shadowColor: '#FF0000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2 },
//   goHomeButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14, fontFamily: 'sans-serif' },
// });

// export default ExpertCalendarUI;
