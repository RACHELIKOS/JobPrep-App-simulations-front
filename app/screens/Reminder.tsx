import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useSelector } from 'react-redux';

import { getSimulationReminderById, confirmSimulation } from '../../api/redux/services/ReminderServer'; // ודא שהנתיב נכון
import { SimulationReminder } from '../models/ReminderModel'; // ודא שהנתיב נכון
import { RootState } from "@/api/store";

const { width, height } = Dimensions.get('window');


const ReminderScreen: React.FC = () => {
  const [reminder, setReminder] = useState<SimulationReminder | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const simulationId = '680f6f97eb5e586c0843555b' //צריך לעדכן
  const token = useSelector((state: RootState) => state.user?.token);

  //לשנות לזה כאשר השרת יהיה מוכן
  useEffect(() => {
   if (!token)
       return
    const fetchReminder = async () => {
      try {
        const response = await getSimulationReminderById(simulationId, token);
        setReminder(response.data);
      } catch (err: any) {
        setError(err.message || 'Unexpected error');
      } finally {
        setLoading(false);
      }
    };

    fetchReminder();
  }, [simulationId, token]);


  // useEffect(() => {
  //   const simulateReminder = async () => {
  //     setLoading(true);

  //     // תזכורת מדומה
  //     const mockReminder: SimulationReminder = {
  //       userName: 'אורי לוי',
  //       expert: 'ד״ר מיכאל',
  //       date: '12/05/2025',
  //       time: '14:30',
  //     };

  //     // נניח "זמן תגובה" מדומה
  //     setTimeout(() => {
  //       setReminder(mockReminder);
  //       setLoading(false);
  //     }, 1000); // מדמה שהשרת עונה אחרי שנייה
  //   };

  //   simulateReminder();
  // }, []);

  const handleConfirmAttendance = async () => {
    if (!token || !simulationId) {
      Alert.alert('Error', 'Authentication token or simulation ID is missing.');
      return;
    }

    try {
      const response = await confirmSimulation(simulationId, token);
      if (response.status === 200) {
        Alert.alert('Success', 'Your attendance has been confirmed!');
        // Optionally, update the UI to reflect confirmation (e.g., disable button)
      } else {
        Alert.alert('Error', response.data?.message || 'Failed to confirm attendance.');
      }
    } catch (err: any) {
      console.error('Error confirming attendance:', err);
      Alert.alert('Error', err.message || 'An unexpected error occurred while confirming attendance.');
    } finally {
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#2196F3" style={styles.loader} />;
  }

  if (error || !reminder) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: {error || 'No reminder found'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hello {reminder.userName},</Text>
      <Text style={styles.message}>
        On  {reminder.date} at {reminder.time}, you have a simulation with expert {reminder.expert}.
      </Text>
      <Pressable style={styles.button} onPress={handleConfirmAttendance}>
        <Text style={styles.buttonText}>Confirm Attendance</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: width * 0.06,  // Increased padding for better spacing
    backgroundColor: 'transparent',  // Removed background color
  },
  title: {
    fontSize: width * 0.1,  // Increased font size for title
    fontWeight: 'bold',
    marginBottom: height * 0.04,  // Adjusted margin for spacing
    color: '#333',
    textAlign: 'center',
  },
  message: {
    fontSize: width * 0.07,  // Increased font size for the message
    color: '#555',
    marginBottom: height * 0.05,  // Increased bottom margin for spacing
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#4CAF50',
    paddingVertical: height * 0.02,  // Adjusted padding for better button size
    paddingHorizontal: width * 0.15,  // Adjusted padding for button width
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: width * 0.05,  // Increased font size for button text
    fontWeight: 'bold',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: width * 0.04,
  },
  loader: { flex: 1, justifyContent: 'center', },
});

export default ReminderScreen;
