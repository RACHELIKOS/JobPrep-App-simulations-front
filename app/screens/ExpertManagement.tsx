import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Dimensions,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import DateTimePicker from '@react-native-community/datetimepicker';
import { TimerPickerModal } from 'react-native-timer-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/api/store';
import { updateWeeklyAvailability } from '@/api/redux/services/ExpertService';
import { updateExpertAvailabilityThunk, updateWeeklyAvailabilityThunk } from '@/api/redux/thunks/expertAvailabilityThunk';
import { RootState } from '@/api/store';
import { useRouter } from 'expo-router';


dayjs.extend(isoWeek);
const screenWidth = Dimensions.get('window').width;

function getWeekDays(referenceDate: dayjs.Dayjs): dayjs.Dayjs[] {
  const startOfWeek = referenceDate.startOf('isoWeek');
  return Array.from({ length: 7 }).map((_, i) => startOfWeek.add(i, 'day'));
}

const WEEK_DAYS_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const ExpertManagement = () => {
  const [currentWeekStart, setCurrentWeekStart] = useState(() =>
    dayjs().startOf('isoWeek')
  );
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [activeTab, setActiveTab] = useState<'weekly' | 'specific'>('weekly');
  const [weeklyAvailability, setWeeklyAvailability] = useState<{
    [key: string]: { start: string; end: string }[];
  }>({});
  const [specificAvailability, setSpecificAvailability] = useState<{
    [date: string]: { start: string; end: string }[];
  }>({});
  const [rangePickerVisible, setRangePickerVisible] = useState(false);
  const [currentSlot, setCurrentSlot] = useState<{
    key: string;
    index: number;
  } | null>(null);

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isStartTime, setIsStartTime] = useState(true);
  const [currentSlotIndex, setCurrentSlotIndex] = useState<number | null>(null);
  const [currentTimeSlotKey, setCurrentTimeSlotKey] = useState<string>('');
  const dispatch = useDispatch<AppDispatch>();
  const expertId = useSelector((state: RootState) => state.user.currentUser?._id);
  const router = useRouter();
  const today = dayjs();
  const weekDays = getWeekDays(currentWeekStart);

  const goToToday = () => {
    setCurrentWeekStart(today.startOf('isoWeek'));
    setSelectedDate(today.format('YYYY-MM-DD'));
  };

  const prevWeek = () => {
    const prev = currentWeekStart.subtract(1, 'week');
    if (prev.isBefore(today.startOf('isoWeek'))) return;
    setCurrentWeekStart(prev);
  };

  const nextWeek = () => {
    setCurrentWeekStart((prev) => prev.add(1, 'week'));
  };

  const onDayPress = (date: dayjs.Dayjs) => {
    if (date.isBefore(today, 'day')) return;
    setSelectedDate(date.format('YYYY-MM-DD'));
  };

  const addTimeSlot = () => {
    const key = activeTab === 'weekly' ? dayjs(selectedDate).format('dddd') : selectedDate;
    const newSlot = { start: '', end: '' };

    if (activeTab === 'weekly') {
      setWeeklyAvailability((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), newSlot],
      }));
    } else {
      setSpecificAvailability((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), newSlot],
      }));
    }
  };

  const removeSlot = (index: number) => {
    const key = activeTab === 'weekly' ? dayjs(selectedDate).format('dddd') : selectedDate;

    if (activeTab === 'weekly') {
      const updated = (weeklyAvailability[key] || []).filter((_, i) => i !== index);
      setWeeklyAvailability((prev) => ({ ...prev, [key]: updated }));
    } else {
      const updated = (specificAvailability[key] || []).filter((_, i) => i !== index);
      setSpecificAvailability((prev) => ({ ...prev, [key]: updated }));
    }
  };

  const openTimePicker = (key: string, index: number, isStart: boolean) => {
    setCurrentTimeSlotKey(key);
    setCurrentSlotIndex(index);
    setIsStartTime(isStart);
    setShowTimePicker(true);
  };

  const convertToWeeklyServerFormat = () => {
    return Object.entries(weeklyAvailability).map(([dayOfWeek, slots]) => ({
      dayOfWeek,
      availableHours: slots
        .filter(slot => slot.start && slot.end)
        .map(slot => `${slot.start} - ${slot.end}`),
    }));
  };
  
  const convertToSpecificServerFormat = () => {
    return Object.entries(specificAvailability).map(([date, slots]) => ({
      date,
      availableHours: slots
        .filter(slot => slot.start && slot.end)
        .map(slot => `${slot.start} - ${slot.end}`),
    }));
  };
  
  const handleConfirmTime = (time: Date) => {
    if (currentSlotIndex === null || !currentTimeSlotKey) return;
    const timeStr = dayjs(time).format('HH:mm');

    if (activeTab === 'weekly') {
      const prev = weeklyAvailability[currentTimeSlotKey] || [];
      const updated = [...prev];
      if (isStartTime) updated[currentSlotIndex].start = timeStr;
      else updated[currentSlotIndex].end = timeStr;
      setWeeklyAvailability({ ...weeklyAvailability, [currentTimeSlotKey]: updated });
    } else {
      const prev = specificAvailability[currentTimeSlotKey] || [];
      const updated = [...prev];
      if (isStartTime) updated[currentSlotIndex].start = timeStr;
      else updated[currentSlotIndex].end = timeStr;
      setSpecificAvailability({ ...specificAvailability, [currentTimeSlotKey]: updated });
    }
    setShowTimePicker(false);
  };

  const renderDay = ({ item }: { item: dayjs.Dayjs }) => {
    const dateStr = item.format('YYYY-MM-DD');
    const isSelected = dateStr === selectedDate;
    const isToday = dateStr === today.format('YYYY-MM-DD');
    const isPast = item.isBefore(today, 'day');

    return (
      <SafeAreaView>
        <TouchableOpacity
          style={[
            styles.dayContainer,
            isSelected && styles.selectedDayContainer,
            isToday && styles.todayBorder,
            isPast && styles.pastDayContainer,
          ]}
          onPress={() => onDayPress(item)}
          activeOpacity={isPast ? 1 : 0.7}
          disabled={isPast}
        >
          <Text style={[styles.dayLabel, isPast && styles.pastDayLabel]}>
            {WEEK_DAYS_LABELS[item.day() === 0 ? 6 : item.day() - 1]}
          </Text>
          <Text
            style={[
              styles.dayNumber,
              isSelected && styles.selectedDayNumber,
              isPast && styles.pastDayNumber,
            ]}
          >
            {item.date()}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  };

  const renderSlots = () => {
    const key = activeTab === 'weekly' ? dayjs(selectedDate).format('dddd') : selectedDate;
    const slots = activeTab === 'weekly'
      ? weeklyAvailability[key] || []
      : specificAvailability[key] || [];
  
    return slots.map((slot, index) => {
      const isStartSet = !!slot.start;
      const isEndSet = !!slot.end;
  
      return (
        <View
          key={index}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 10,
            justifyContent: 'space-between',
          }}
        >
          <TouchableOpacity
            onPress={() => openTimePicker(key, index, true)}
            style={styles.timeButton}
          >
            <Text style={{ color: isStartSet ? 'black' : 'gray' }}>
              {slot.start || 'Start Time'}
            </Text>
          </TouchableOpacity>
  
          <Text style={{ marginHorizontal: 8 }}>–</Text>
  
          <TouchableOpacity
            onPress={() => openTimePicker(key, index, false)}
            style={styles.timeButton}
          >
            <Text style={{ color: isEndSet ? 'black' : 'gray' }}>
              {slot.end || 'End Time'}
            </Text>
          </TouchableOpacity>
  
          <TouchableOpacity
            onPress={() => removeSlot(index)}
            style={styles.removeButton}
          >
            <Text style={{ color: 'red' }}>🗑</Text>
          </TouchableOpacity>
        </View>
      );
    });
  };
  

  const renderAvailabilitySection = () => {
    const dayOfWeek = dayjs(selectedDate).format('dddd');

    return (
      <View style={{ padding: 16 }}>
        <View style={styles.tabToggleContainer}>
          <TouchableOpacity
            style={[styles.tabToggle, activeTab === 'weekly' && styles.activeTab]}
            onPress={() => setActiveTab('weekly')}
          >
            <Text style={[styles.tabText, activeTab === 'weekly' && styles.activeTabText]}>
              Weekly Availability
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabToggle, activeTab === 'specific' && styles.activeTab]}
            onPress={() => setActiveTab('specific')}
          >
            <Text style={[styles.tabText, activeTab === 'specific' && styles.activeTabText]}>
              Specific Date
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.availabilityHeader}>
          {activeTab === 'weekly'
            ? `Default availability for ${dayOfWeek}`
            : `Custom availability for ${dayjs(selectedDate).format('MMMM D')}`}
        </Text>

        {renderSlots()}

        <TouchableOpacity style={styles.addSlotButton} onPress={addTimeSlot}>
          <Text style={styles.addSlotButtonText}>+ Add Time Slot</Text>
        </TouchableOpacity>

        {activeTab === 'specific' && (
          <Text style={styles.warningText}>
            This will override your default {dayOfWeek} availability.
          </Text>
        )}

<TouchableOpacity
  style={styles.saveButton}
  onPress={async () => {
    try {
      if (!expertId) return;

      if (activeTab === 'weekly') {
        const formatted = Object.entries(weeklyAvailability).reduce((acc, [day, slots]) => {
          acc[day] = slots
            .filter(slot => slot.start && slot.end)
            .map(slot => `${slot.start} - ${slot.end}`);
          return acc;
        }, {} as { [key: string]: string[] });
      
        await dispatch(updateWeeklyAvailabilityThunk(expertId, formatted));
      } else {
        for (const [date, slots] of Object.entries(specificAvailability)) {
          const formattedAvailability: { [time: string]: 'available' } = {};
          slots.forEach(slot => {
            if (slot.start && slot.end) {
              formattedAvailability[`${slot.start} - ${slot.end}`] = 'available';
            }
          });
          await dispatch(updateExpertAvailabilityThunk(expertId, date, formattedAvailability));
        }
        
      }
      alert('Availability saved successfully!');
      router.push('/')
    } catch (error) {
      console.error('Error saving availability:', error);
    }
  }}
>
  <Text style={styles.saveButtonText}>
    Save {activeTab === 'weekly' ? 'Weekly' : 'Custom'} Availability
  </Text>
</TouchableOpacity>

        {showTimePicker && (
  <DateTimePicker
    value={new Date()}
    mode="time"
    is24Hour={false}
    display="default"
    onChange={(event, selectedDate) => {
      setShowTimePicker(false);
      if (selectedDate) {
        handleConfirmTime(selectedDate);
      }
    }}
  />
)}
      </View>
    );
  };
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView>
        <Text style={{ textAlign: 'center', fontSize: 25, margin: 25 }}>
          Let's Set Up Your Availability!!
        </Text>

        <View style={styles.todayContainer}>
          <TouchableOpacity onPress={goToToday} style={styles.todayBtn}>
            <Text style={styles.todayTxtBtn}>Today</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.header}>
          <TouchableOpacity onPress={prevWeek} style={styles.navBtn}>
            <Text style={styles.navBtnText}>{'<'}</Text>
          </TouchableOpacity>
          <Text style={styles.weekLabel}>{currentWeekStart.format('MMM D, YYYY')}</Text>
          <TouchableOpacity onPress={nextWeek} style={styles.navBtn}>
            <Text style={styles.navBtnText}>{'>'}</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={weekDays}
          keyExtractor={(item) => item.format('YYYY-MM-DD')}
          renderItem={renderDay}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.weekListContainer}
          style={styles.weekList}
        />
        {renderAvailabilitySection()}
      </ScrollView>
    </SafeAreaView>
  );
};
export default ExpertManagement;

const styles = StyleSheet.create({
  todayContainer: {
    alignItems: 'center',
    marginVertical: 12,
  },
  todayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f00',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 20,
    elevation: 3,
  },
  todayTxtBtn: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  header: {
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  navBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f00',
    borderRadius: 6,
  },
  navBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  weekLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  weekListContainer: {
    paddingHorizontal: 10,
  },
  weekList: {
    marginTop: 10,
    marginBottom: 15,
  },
  dayContainer: {
    width: 48,
    height: 80,
    borderRadius: 10,
    marginHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedDayContainer: {
    backgroundColor: '#f00',
    borderColor: '#f44336',
  },
  todayBorder: {
    borderWidth: 2,
    borderColor: '#f44336',
  },
  pastDayContainer: {
    backgroundColor: '#eee',
    borderColor: '#ccc',
  },
  dayLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
    fontWeight: '600',
  },
  pastDayLabel: {
    color: '#bbb',
  },
  dayNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  pastDayNumber: {
    color: '#bbb',
  },
  selectedDayNumber: {
    color: 'white',
  },
  tabToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  tabToggle: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#f00',
    borderRadius: 20,
    marginHorizontal: 6,
  },
  activeTab: {
    backgroundColor: '#f00',
  },
  tabText: {
    color: '#f00',
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#fff',
  },
  availabilityHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  infoText: {
    textAlign: 'center',
    marginBottom: 12,
    color: '#555',
  },
  addSlotButton: {
    alignSelf: 'center',
    backgroundColor: '#ddd',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 10,
  },
  addSlotButtonText: {
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  warningText: {
    fontSize: 12,
    color: '#c00',
    textAlign: 'center',
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: '#f00',
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  timeButton: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#888',
    borderRadius: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  removeButton: {
    marginLeft: 10,
  },
});















////this code works but it has to be modified...
// import React, { useEffect, useState, useRef } from 'react';
// import { Calendar, CalendarList, LocaleConfig } from 'react-native-calendars'
// import { StyleSheet, Modal, Pressable, Text, View, TextInput, ScrollView, ActivityIndicator, Button, TouchableOpacity, Alert } from 'react-native';
// import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
// import dayjs from 'dayjs';
// import TimeSlotSelector from './TimeSlotSelector';


// const ExpertManagement = () => {

//     const [modalVisible, setModalVisible] = useState(false);
//     const [selectedDate, setSelectedDate] = useState('');
//     const [timeModalVisible, setTimeModalVisible] = useState(false);
//     const calendarRef = useRef<any>(null);

//     const handleDayPress = (day: any) => {
//         console.log('selected day', day);
//         setModalVisible(true);
//         setSelectedDate(day);
//     }

//     const goToToday = () => {
//         const today = dayjs();
//         calendarRef.current?.scrollToDay?.(
//             { year: today.year(), month: today.month() + 1, day: today.date() },
//             0,
//             true
//         );
//     }

//     return (
//         <>
//             <SafeAreaProvider>
//                 <SafeAreaView style={{ flex: 1 }}>
//                     <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
//                         <Text style={{ 'textAlign': 'center', 'color': '#f00', 'fontSize': 25, margin: 25 }}>Let's Set Up Your Availability!!</Text>
//                         <View style={{ alignItems: 'flex-start', marginLeft: 8, marginBottom: 5 }}>
//                             <TouchableOpacity
//                                 style={styles.todayBtn}
//                                 onPress={() => goToToday()}>
//                                 <Text style={styles.todayTxtBtn}>Today</Text>
//                             </TouchableOpacity>
//                         </View>

//                         <CalendarList
//                             ref={calendarRef}
//                             pagingEnabled
//                             style={styles.calendar}
//                             onDayPress={day => handleDayPress(day.dateString)}
//                             markedDates={{
//                                 [selectedDate]: {
//                                     selected: true,
//                                     selectedColor: '#ffcdd2',
//                                 },
//                                 [dayjs().format('YYYY-MM-DD')]: {
//                                     marked: true,
//                                     dotColor: 'red',
//                                     customStyles: {
//                                         text: {
//                                             color: '#ffcdd2',
//                                         }
//                                     }
//                                 }
//                             }}
//                             pastScrollRange={12}
//                             futureScrollRange={12}
//                             showScrollIndicator
//                         />
                       
//                     </ScrollView>


//                     <Modal
//                         animationType="slide"
//                         transparent={true}
//                         visible={modalVisible}
//                         onRequestClose={() => {
//                             Alert.alert('Modal has been closed');
//                             setModalVisible(false);
//                         }}
//                     >
//                         <View style={styles.modalOverlay}>
//                             <Pressable
//                                 style={StyleSheet.absoluteFill}
//                                 onPress={() => setModalVisible(false)}
//                             />
//                             <View style={styles.scrollableModalView}>
//                                 <ScrollView contentContainerStyle={styles.scrollViewContent}>
//                                     <TimeSlotSelector selectedDate={selectedDate} />
//                                     <Pressable
//                                         style={[styles.button, styles.buttonClose]}
//                                         onPress={() => setModalVisible(false)}
//                                     >
//                                         <Text style={styles.textStyle}>Finish</Text>
//                                     </Pressable>
//                                 </ScrollView>
//                             </View>
//                         </View>
//                     </Modal>
//                 </SafeAreaView>
//             </SafeAreaProvider>
//         </>
//     );
// }

// export default ExpertManagement;

// const styles = StyleSheet.create({
//     calendar: {
//         borderWidth: 1,
//         borderColor: '#f00',
//         height: 350,
//         color: '#f00',
//     },
//     centeredView: {
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//     },
//     button: {
//         borderRadius: 20,
//         padding: 10,
//         elevation: 2,
//     },
//     buttonClose: {
//         backgroundColor: '#2196F3',
//     },
//     textStyle: {
//         color: 'white',
//         fontWeight: 'bold',
//         textAlign: 'center',
//     },
//     todayBtn: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'center',
//         backgroundColor: '#f44336',
//         borderRadius: 6,
//         paddingVertical: 4,
//         paddingHorizontal: 8,
//     },
//     todayTxtBtn: {
//         color: 'white',
//         fontWeight: 'bold',
//         marginLeft: 5,
//         fontSize: 14,
//     },
//     scrollableModalView: {
//         backgroundColor: 'white',
//         borderTopLeftRadius: 20,
//         borderTopRightRadius: 20,
//         paddingVertical: 10,
//         paddingHorizontal: 16,
//         height: 300, // ⬅️ Fixed small height (not %!)
//         width: '100%',
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: -2 },
//         shadowOpacity: 0.25,
//         shadowRadius: 4,
//         elevation: 10,
//     },
//     scrollViewContent: {
//         paddingBottom: 20,
//         alignItems: 'center',
//     },
//     scrollText: {
//         fontSize: 20,
//     },
//     modalOverlay: {
//         flex: 1,
//         justifyContent: 'flex-end',
//         backgroundColor: 'rgba(0,0,0,0.4)',
//     },
// })