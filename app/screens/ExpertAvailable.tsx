// import React, { useState, useEffect, useCallback, useMemo } from 'react';
// import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert } from 'react-native';
// import { Picker } from '@react-native-picker/picker';
// import { Calendar } from 'react-native-calendars';
// import { parse, format } from 'date-fns';
// import { useSelector } from 'react-redux'; // הוסף את האימפורט הזה

// import { add, getById } from "../../api/redux/services/ExpertAvailabilityServer";
// import { ExpertAvailability, SimulationPayload } from '../../types/types'
// import { RootState } from "@/api/store";

// // הטוקן גם זמין בסטייט אם תרצה להשתמש בו:
// const expertId = '67ebaef5e14ca8ff14aa23b8';

// // interface AvailabilityItem {
// //   date: Date;
// //   availableHours: string[];
// // }

// // MOCK DATA מעודכן
// const mockAvailability: ExpertAvailability[] = [
//   { date: new Date('2025-06-01'), availableHours: ['04:00 - 10:00', '10:00 - 10:45', '12:00 - 13:00'] },
//   { date: new Date('2025-06-27'), availableHours: ['08:30 - 09:00', '11:00 - 12:00', '14:00 - 15:00'] },
//   { date: new Date('2025-06-28'), availableHours: ['09:30 - 10:00', '12:00 - 13:45', '14:00 - 18:00'] },
//   { date: new Date('2025-06-30'), availableHours: ['10:00 - 10:30'] },
// ];

// export default function ExpertCalendarUI() {
//   const userId = useSelector((state: RootState) => state.user.currentUser?._id); // **חדש: שלוף את ה-ID של המשתמש המחובר**
//   const token = useSelector((state: RootState) => state.user?.token);
//   const [selectedDuration, setSelectedDuration] = useState<number>(30);
//   const [selectedDate, setSelectedDate] = useState<Date>();
//   const [availableDatesWithHours, setAvailableDatesWithHours] = useState<ExpertAvailability[]>([]);
//   const [availableHours, setAvailableHours] = useState<string[]>([]);
//   const [selectedHour, setSelectedHour] = useState<string>('');
//   const [isConfirmed, setIsConfirmed] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [markedDates, setMarkedDates] = useState<Record<string, any>>({});
//   const today = new Date();


//   // Fetch availability data
//   const fetchAvailability = useCallback(async () => {
//     if (!expertId || !token) {
//       console.warn('Expert ID or Token not available yet.');
//       setLoading(false);
//       return;
//     }
//     try {
//       const response = await getById(expertId, token);
//       const data: ExpertAvailability[] = response.data;
//       setAvailableDatesWithHours(data.filter(item => new Date(item.date).getTime() >= today.setHours(0, 0, 0, 0)));
//     } catch (error: any) {
//       console.error('Failed to fetch availability', error.response ? error.response.data : error.message);
//       // Alert.alert('Failed to fetch availability', error.response ? error.response.data : error.message);
//       // setAvailableDatesWithHours(mockAvailability.filter(item => new Date(item.date).getTime() >= today.setHours(0, 0, 0, 0)));
//     } finally {
//       setLoading(false);
//     }
//   }, [today, token, expertId]);

//   useEffect(() => {
//     fetchAvailability();
//   }, [expertId,token]);

//   // Update available hours and marked dates
//   useEffect(() => {
//     const updateAvailability = () => {
//       if (selectedDate) {
//         const selectedDay = availableDatesWithHours.find(item =>
//           item.date.toISOString().split('T')[0] === selectedDate?.toISOString().split('T')[0]
//         );
//         const generatedHours = selectedDay ? generateAvailableHours(selectedDay, selectedDuration) : [];
//         setAvailableHours(generatedHours);
//         setSelectedHour('');
//       }

//       const updatedMarkedDates = availableDatesWithHours.reduce((acc, item) => {
//         const validHours = generateAvailableHours(item, selectedDuration);
//         if (validHours.length > 0) {
//           acc[item.date.toISOString().split('T')[0]] = { marked: true, dotColor: 'blue' };
//         }
//         return acc;
//       }, {} as Record<string, any>);

//       setMarkedDates(updatedMarkedDates);
//     };

//     updateAvailability();
//   }, [selectedDate, selectedDuration, availableDatesWithHours]);

//   // Generate available hours based on selected duration
//   const generateAvailableHours = useCallback((time: ExpertAvailability, duration: number) => {
//     const validHours: string[] = [];

//     time.availableHours.forEach(timeRange => {
//       const [startStr, endStr] = timeRange.split(' - ');
//       const startTime = parse(startStr, 'HH:mm', new Date());
//       const endTime = parse(endStr, 'HH:mm', new Date());
//       const totalMinutes = (endTime.getTime() - startTime.getTime()) / (1000 * 60);

//       if (totalMinutes >= duration) {
//         let currentTime = startTime;

//         if (time.date.toDateString() === today.toDateString() && startTime < today) {
//           const roundedMinutes = Math.ceil(today.getMinutes() / 15) * 15;
//           startTime.setHours(today.getHours(), roundedMinutes, 0, 0);
//         }

//         while (currentTime.getTime() + duration * 60000 <= endTime.getTime()) {
//           const newEndTime = new Date(currentTime.getTime() + duration * 60000);
//           validHours.push(`${format(currentTime, 'HH:mm')} - ${format(newEndTime, 'HH:mm')}`);
//           currentTime = new Date(currentTime.getTime() + 15 * 60000);
//         }
//       }
//     });

//     return [...new Set(validHours)].sort();
//   }, [today]);

//   // Confirm appointment
//   const handleConfirm = useCallback(async () => {
//     if (!expertId || !token || !userId || !selectedHour || !selectedDate) {
//       console.warn('Expert ID or Token not available yet. Skipping fetch.');
//       Alert.alert('Expert ID or Token not available yet. Skipping fetch.');
//       setLoading(false);
//       return;
//     }
//     const [start,end] = selectedHour.split(' - ');

//     const payload: SimulationPayload = {
//       userId: userId,
//       expertId: expertId,
//       date: selectedDate.getDate().toString(),
//       startTime:start ,
//       endTime: end,
//       // categoryId: '',
//       // simulation: 'string',
//       status: 'scheduled',
//       duration: selectedDuration
//       // ... אם יש עוד שדות שהשרת מצפה להם ב-body של ה-POST ל-simulations, הוסף אותם כאן
//     };

//     // { date: selectedDate, availableHours: [selectedHour] }
//     if (selectedDate && selectedHour) {
//       try {
//         await add(payload, token);
//         console.log('Appointment saved!');
//         setIsConfirmed(true);
//       } catch (error: any) {
//         console.error('Failed to save appointment:', error.response ? error.response.data : error.message);
//         Alert.alert('Failed to save appointment:', error.response ? error.response.data : error.message);
//       }
//     }
//   }, [selectedDate, selectedHour, token]);

//   if (loading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#2563EB" />
//       </View>
//     );
//   }

//   return (
//     <ScrollView style={styles.container}>
//       <Text style={styles.title}>Make an appointment</Text>

//       {/* Select session length */}
//       <Text style={styles.subtitle}>Select session length</Text>
//       <View style={styles.durationContainer}>
//         {[30, 45, 60].map(duration => (
//           <TouchableOpacity
//             key={duration}
//             onPress={() => setSelectedDuration(duration)}
//             style={[styles.durationButton, selectedDuration === duration && styles.selectedDurationButton]}
//           >
//             <Text style={[styles.durationText, selectedDuration === duration && styles.selectedDurationText]}>
//               {duration} minutes
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </View>

//       {/* Select a date */}
//       <Text style={styles.subtitle}>Select a date</Text>

//       {/* {availableDatesWithHours.length > 0 ? ( */}
//         <Calendar
//           minDate={today.toISOString().split('T')[0]}

//           markedDates={{
//             ...markedDates,
//             ...(selectedDate && {
//               [selectedDate.toISOString().split('T')[0]]: {
//                 selected: true,
//                 selectedColor: '#2563EB',
//                 marked: true,
//                 dotColor: 'white'
//               }
//             }),
//           }}
//           onDayPress={day => setSelectedDate(new Date(day.dateString))}
//           theme={{
//             selectedDayBackgroundColor: '#2563EB',
//             selectedDayTextColor: 'white',
//             todayTextColor: 'red',
//             arrowColor: '#1E3A8A'
//           }}
//         />
//       {/* ) : (
//         <Text style={styles.noDatesMessage}>
//           There are no dates available for the session length you selected.
//         </Text>
//       )} */}

//       {selectedDate && availableHours.length > 0 && (
//         <ScrollView style={styles.timeSelectorContainer}>
//           <View style={styles.timeInputRow}>

//             <Text style={styles.timeSelectorText}>Choose a time</Text>
//             <View style={styles.pickerContainer}>
//               <Picker
//                 selectedValue={selectedHour}
//                 onValueChange={itemValue => {
//                   setSelectedHour(itemValue);
//                   setIsConfirmed(false);
//                 }}
//                 style={styles.picker}
//                 dropdownIconColor="#333"
//               >
//                 <Picker.Item label="-- Select Hour --" value='' />
//                 {availableHours.map((hour) => (
//                   <Picker.Item label={hour} value={hour} key={hour} />
//                 ))}
//               </Picker>
//             </View>
//           </View>

//           <TouchableOpacity
//             onPress={handleConfirm}
//             disabled={isConfirmed || !selectedHour}
//             style={[styles.confirmButton, (isConfirmed || !selectedHour) && styles.confirmButtonDisabled]}
//           >
//             <Text style={styles.confirmButtonText}>Confirm</Text>
//           </TouchableOpacity>
//         </ScrollView>
//       )}

//       {selectedDate && availableHours.length === 0 && selectedDuration !== null && (
//         <Text style={styles.noHoursMessage}>
//           There are no available hours for the selected session length.
//         </Text>
//       )}

//       {isConfirmed && selectedHour && (
//         <ScrollView style={styles.confirmationContainer}>
//           <Text style={styles.confirmationTitle}>Your meeting is scheduled!</Text>
//           <Text style={styles.confirmationDetails}>
//             On date: {selectedDate?.toDateString()}
//           </Text>
//           <Text style={styles.confirmationDetails}>
//             At time: {selectedHour}
//           </Text>
//           <Text style={styles.confirmationDetails}>
//             Meeting duration: {selectedDuration} minutes
//           </Text>
//         </ScrollView>
//       )}
//     </ScrollView>
//   );
// }


// const styles = StyleSheet.create({
//   container: {
//     // flex: 1,
//     paddingVertical: 20,
//     padding: 16,
//     backgroundColor: '#fff'
//   },
//   title: {
//     fontSize: 22,
//     fontWeight: 'bold',
//     textAlign: 'center',
//     marginBottom: 20,
//     color: '#1E3A8A'
//   },
//   subtitle: {
//     fontSize: 18,
//     paddingVertical: 10,
//     fontWeight: '600',
//     marginBottom: 6,
//     color: '#333'
//   },
//   durationContainer: {
//     flexDirection: 'row',
//     justifyContent: 'flex-start',
//     marginBottom: 16
//   },
//   durationButton: {
//     paddingHorizontal: 15,
//     paddingVertical: 10,
//     marginRight: 10,
//     borderRadius: 15,
//     borderWidth: 1,
//     backgroundColor: '#fff',
//     borderColor: '#ccc'
//   },
//   selectedDurationButton: {
//     backgroundColor: '#2563EB',
//     borderColor: '#1E3A8A'
//   },
//   durationText: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#333'
//   },
//   selectedDurationText: {
//     color: 'white'
//   },
//   noDatesMessage: {
//     color: 'red',
//     fontWeight: '500',
//     marginTop: 16
//   },
//   timeSelectorContainer: {
//     marginTop: 24,
//     marginBottom: 16,
//   },
//   timeInputRow: { // סגנון חדש עבור השורה של הכותרת והבורר
//     flexDirection: 'row',
//     alignItems: 'center', // יישור אנכי למרכז
//     justifyContent: 'space-between', // פיזור רווח בין הכותרת לבורר
//     marginBottom: 8, // מרווח מתחת לשורה
//   },
//   timeSelectorText: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//     marginRight: 10,
//   },
//   pickerContainer: {
//     flex: 1, // מאפשר לבורר לתפוס את שארית הרוחב
//     borderWidth: 1,
//     borderColor: '#ccc',
//     borderRadius: 10,
//     backgroundColor: '#fff',
//     paddingTop: 0,
//   },
//   picker: {
//     height: 50,
//     width: '100%'
//   },
//   confirmButton: {
//     backgroundColor: '#4CAF50',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     alignSelf: 'flex-end',
//     marginTop: 10,
//     marginBottom: 20

//   },
//   confirmButtonDisabled: {
//     backgroundColor: '#A9A9A9'
//   },
//   confirmButtonText: {
//     color: '#fff',
//     fontWeight: '600'
//   },
//   noHoursMessage: {
//     color: 'red',
//     fontWeight: '500',
//     marginTop: 16
//   },
//   confirmationContainer: {
//     marginTop: 32,
//     alignItems: 'center'
//   },
//   confirmationTitle: {
//     color: '#228B22',
//     fontSize: 18,
//     fontWeight: '700',
//     marginBottom: 8
//   },
//   confirmationDetails: {
//     color: '#1E3A8A',
//     fontSize: 16
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center'
//   }
// });
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Calendar } from 'react-native-calendars';
import { parse, format } from 'date-fns';
import { useSelector } from 'react-redux';

import { add, getById } from "../../api/redux/services/ExpertAvailabilityServer";
import { ExpertAvailability, SimulationPayload } from '../../types/types'; // ExpertAvailability has date: Date
import { RootState } from "@/api/store";

const expertId = '67ebaef5e14ca8ff14aa23b8';
const category = '67ebff91c55508a7fe4cf07d'
// Interface for the raw data structure coming from the API
// interface RawExpertAvailabilityFromApi {
//   date: string; // Date from API is a string
//   availableHours: string[];
//   // Add any other properties that might be part of the item from the API
//   [key: string]: any; // Allows for other properties not explicitly defined
// }

export default function ExpertCalendarUI() {
  const userId = useSelector((state: RootState) => state.user.currentUser?._id);
  const token = useSelector((state: RootState) => state.user?.token);
  const [selectedDuration, setSelectedDuration] = useState<number>(30);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [availableDatesWithHours, setAvailableDatesWithHours] = useState<ExpertAvailability[]>([]);
  const [availableHours, setAvailableHours] = useState<string[]>([]);
  const [selectedHour, setSelectedHour] = useState<string>('');
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [loading, setLoading] = useState(true); // Loading for initial fetch
  const [confirmLoading, setConfirmLoading] = useState(false); // Loading for confirm action
  const [markedDates, setMarkedDates] = useState<Record<string, any>>({});

  const todayStringForCalendar = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

  // Fetch availability data
  const fetchAvailability = useCallback(async () => {
    if (!expertId || !token) {
      console.warn('Expert ID or Token not available yet.');
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await getById(expertId, token);
      // Log the raw response.data to see its actual structure
      console.log("Raw response.data from API: ", response.data);

      // Perform a type assertion: tell TypeScript that response.data is an array of RawExpertAvailabilityFromApi items
      // This is the crucial part for matching the server's output
      const dataFromApi = response.data as unknown as ExpertAvailability[];

      const startOfTodayForFilter = new Date();
      startOfTodayForFilter.setHours(0, 0, 0, 0);

      // Now, map over `dataFromApi`. `rawItem` will be correctly typed.
      // rawItem.date is a string here.
      const processedData: ExpertAvailability[] = dataFromApi
        .map(rawItem => ({
          ...rawItem, // Spread properties like availableHours and any others
          date: new Date(rawItem.date) // Convert date STRING from API to Date OBJECT
        }))
        .filter(processedItem => {
          // Ensure date is valid after new Date() conversion
          if (isNaN(processedItem.date.getTime())) {
            console.warn(`Invalid date string received from API: ${rawItem.date}`);
            return false; // Filter out invalid dates
          }
          return processedItem.date.getTime() >= startOfTodayForFilter.getTime();
        });

      setAvailableDatesWithHours(processedData);
    } catch (error: any) {
      console.error('Failed to fetch availability', error.response ? error.response.data : error.message);
      Alert.alert('Failed to fetch availability', error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }, [token, expertId]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  // Generate available hours based on selected duration
  const generateAvailableHours = useCallback((availabilityItem: ExpertAvailability, duration: number) => {
    const validHours: string[] = [];
    // availabilityItem.date is a Date object here because it was processed
    const itemDateString = format(availabilityItem.date, 'yyyy-MM-dd');
    const todayFormattedString = format(new Date(), 'yyyy-MM-dd');

    availabilityItem.availableHours.forEach(timeRange => {
      const [startStr, endStr] = timeRange.split(' - ');
      const slotStartTime = parse(startStr, 'HH:mm', new Date());
      const slotEndTime = parse(endStr, 'HH:mm', new Date());
      const totalMinutes = (slotEndTime.getTime() - slotStartTime.getTime()) / (1000 * 60);

      if (totalMinutes >= duration) {
        let currentTime = new Date(slotStartTime);

        if (itemDateString === todayFormattedString) {
          const now = new Date();
          if (currentTime.getTime() < now.getTime()) {
            const adjustedStartTimeForToday = new Date(now);
            const roundedMinutes = Math.ceil(now.getMinutes() / 15) * 15;
            adjustedStartTimeForToday.setMinutes(roundedMinutes, 0, 0);
            if (adjustedStartTimeForToday.getTime() < slotEndTime.getTime()) {
              currentTime = adjustedStartTimeForToday.getTime() > slotStartTime.getTime() ? adjustedStartTimeForToday : new Date(slotStartTime);
            } else {
              return;
            }
          }
        }
        if (currentTime.getTime() < slotStartTime.getTime()) {
          currentTime = new Date(slotStartTime);
        }
        while (currentTime.getTime() + duration * 60000 <= slotEndTime.getTime()) {
          const newEndTime = new Date(currentTime.getTime() + duration * 60000);
          validHours.push(`${format(currentTime, 'HH:mm')} - ${format(newEndTime, 'HH:mm')}`);
          currentTime = new Date(currentTime.getTime() + 15 * 60000);
        }
      }
    });
    return [...new Set(validHours)].sort();
  }, []);

  // Update available hours and marked dates
  useEffect(() => {
    const updateAvailabilityDisplay = () => {
      if (selectedDate) {
        const selectedDateString = format(selectedDate, 'yyyy-MM-dd');
        const selectedDayEntry = availableDatesWithHours.find(item =>
          format(item.date, 'yyyy-MM-dd') === selectedDateString
        );
        const generatedHours = selectedDayEntry ? generateAvailableHours(selectedDayEntry, selectedDuration) : [];
        setAvailableHours(generatedHours);
        setSelectedHour('');
      } else {
        setAvailableHours([]);
      }
      const updatedMarkedDates = availableDatesWithHours.reduce((acc, item) => {
        const dateString = format(item.date, 'yyyy-MM-dd');
        const validHours = generateAvailableHours(item, selectedDuration);
        if (validHours.length > 0) {
          acc[dateString] = { marked: true, dotColor: 'blue' };
        }
        return acc;
      }, {} as Record<string, any>);
      setMarkedDates(updatedMarkedDates);
    };
    updateAvailabilityDisplay();
  }, [selectedDate, selectedDuration, availableDatesWithHours, generateAvailableHours]);

  // Confirm appointment
  const handleConfirm = useCallback(async () => {
    if (!expertId || !token || !userId || !selectedHour || !selectedDate) {
      Alert.alert('Missing Information', 'Please ensure all details are selected.');
      return;
    }
    setConfirmLoading(true);
    const [start, end] = selectedHour.split(' - ');
    const payload: SimulationPayload = {
      userId: userId,
      expertId: expertId,
      date: format(selectedDate, 'yyyy-MM-dd'), // Server expects date as 'yyyy-MM-dd' string
      startTime: start,
      endTime: end,
      status: 'scheduled',
      categoryId: category,
      duration: selectedDuration,
      simulation:'123456S1'
    };
    try {
      await add(payload, token);
      console.log('Appointment saved!');
      setIsConfirmed(true);
    } catch (error: any) {
      console.error('Failed to save appointment:', error.response ? error.response.data : error.message);
      Alert.alert('Failed to save appointment', error.response?.data?.message || error.message);
      setIsConfirmed(false);
    } finally {
      setConfirmLoading(false);
    }
  }, [selectedDate, selectedHour, selectedDuration, token, userId, expertId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Make an appointment</Text>
      <Text style={styles.subtitle}>Select session length</Text>
      <View style={styles.durationContainer}>
        {[30, 45, 60].map(duration => (
          <TouchableOpacity
            key={duration}
            onPress={() => {
              setSelectedDuration(duration);
              setIsConfirmed(false);
              setSelectedHour('');
            }}
            style={[styles.durationButton, selectedDuration === duration && styles.selectedDurationButton]}
          >
            <Text style={[styles.durationText, selectedDuration === duration && styles.selectedDurationText]}>
              {duration} minutes
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.subtitle}>Select a date</Text>
      <Calendar
        minDate={todayStringForCalendar}
        markedDates={{
          ...markedDates,
          ...(selectedDate && {
            [format(selectedDate, 'yyyy-MM-dd')]: {
              selected: true,
              selectedColor: '#2563EB',
              ...(markedDates[format(selectedDate, 'yyyy-MM-dd')] || {}),
              dotColor: 'white'
            }
          }),
        }}
        onDayPress={day => {
          setSelectedDate(new Date(day.dateString + 'T00:00:00'));
          setIsConfirmed(false);
          setSelectedHour('');
        }}
        theme={{
          selectedDayBackgroundColor: '#2563EB',
          selectedDayTextColor: 'white',
          todayTextColor: 'red',
          arrowColor: '#1E3A8A'
        }}
      />
      {selectedDate && availableHours.length > 0 && (
        <ScrollView style={styles.timeSelectorContainer} nestedScrollEnabled={true}>
          <View style={styles.timeInputRow}>
            <Text style={styles.timeSelectorText}>Choose a time</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedHour}
                onValueChange={itemValue => {
                  setSelectedHour(itemValue);
                  setIsConfirmed(false);
                }}
                style={styles.picker}
                dropdownIconColor="#333"
              >
                <Picker.Item label="-- Select Hour --" value='' />
                {availableHours.map((hour) => (
                  <Picker.Item label={hour} value={hour} key={hour} />
                ))}
              </Picker>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleConfirm}
            disabled={isConfirmed || !selectedHour || confirmLoading}
            style={[styles.confirmButton, (isConfirmed || !selectedHour || confirmLoading) && styles.confirmButtonDisabled]}
          >
            {confirmLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.confirmButtonText}>Confirm</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      )}
      {selectedDate && availableHours.length === 0 && (
        <Text style={styles.noHoursMessage}>
          There are no available hours for the selected session length on this date.
        </Text>
      )}
      {isConfirmed && selectedHour && selectedDate && (
        <ScrollView style={styles.confirmationContainer} nestedScrollEnabled={true}>
          <Text style={styles.confirmationTitle}>Your meeting is scheduled!</Text>
          <Text style={styles.confirmationDetails}>
            On date: {format(selectedDate, 'EEE, MMM dd, yyyy')}
          </Text>
          <Text style={styles.confirmationDetails}>
            At time: {selectedHour}
          </Text>
          <Text style={styles.confirmationDetails}>
            Meeting duration: {selectedDuration} minutes
          </Text>
        </ScrollView>
      )}
    </ScrollView>
  );
}

// Styles remain the same
const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
    padding: 16,
    backgroundColor: '#fff'
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#1E3A8A'
  },
  subtitle: {
    fontSize: 18,
    paddingVertical: 10,
    fontWeight: '600',
    marginBottom: 6,
    color: '#333'
  },
  durationContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 16
  },
  durationButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    borderRadius: 15,
    borderWidth: 1,
    backgroundColor: '#fff',
    borderColor: '#ccc'
  },
  selectedDurationButton: {
    backgroundColor: '#2563EB',
    borderColor: '#1E3A8A'
  },
  durationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333'
  },
  selectedDurationText: {
    color: 'white'
  },
  noDatesMessage: {
    color: 'red',
    fontWeight: '500',
    marginTop: 16
  },
  timeSelectorContainer: {
    marginTop: 24,
    marginBottom: 16,
  },
  timeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timeSelectorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 10,
  },
  pickerContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
    width: '100%'
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-end',
    marginTop: 10,
    marginBottom: 20,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#A9A9A9'
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  noHoursMessage: {
    color: 'red',
    fontWeight: '500',
    marginTop: 16,
    textAlign: 'center',
    paddingVertical: 10,
  },
  confirmationContainer: {
    marginTop: 32,
    alignItems: 'center'
  },
  confirmationTitle: {
    color: '#228B22',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8
  },
  confirmationDetails: {
    color: '#1E3A8A',
    fontSize: 16,
    marginBottom: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }
});