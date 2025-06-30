import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert, Modal } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { format } from 'date-fns';
import { bookSimulation } from '../../api/redux/services/CreateSimulationServer';
import { SimulationPayload } from '../../types/createSimulationTypas';
import { useRouter } from 'expo-router';

const SimulationSummary: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const router = useRouter();
  
  // פענוח simulation עם טיפול בשגיאות
  const { selectedDate, selectedHour, selectedDuration, simulation: simulationString, userId, expertId, categoryId, token } = route.params;
  const simulation = simulationString ? (() => {
    try {
      return JSON.parse(simulationString as string);
    } catch (e) {
      console.error('JSON Parse Error in SimulationSummary:', e);
      return undefined;
    }
  })() : undefined;

  const [confirmLoading, setConfirmLoading] = useState(false);

  const handleConfirm = useCallback(async () => {
    if (!expertId || !token || !userId || !selectedHour || !selectedDate || !simulation) {
      Alert.alert('Missing Information', 'Please ensure all details are selected.');
      return;
    }
    setConfirmLoading(true);
    const [start, end] = selectedHour.split(' - ');
    const payload: SimulationPayload = {
      userId,
      expertId,
      date: format(new Date(selectedDate), 'yyyy-MM-dd'),
      startTime: start,
      endTime: end,
      status: 'scheduled',
      categoryId,
      duration: selectedDuration || 30,
      simulation: simulation._id,
    };
    try {
      await bookSimulation(payload, token);
      Alert.alert(
        'Your Simulation is Scheduled!',
        'Your appointment has been successfully scheduled.',
        [{ text: 'OK', onPress: () => router.push('/') }],
        { cancelable: false }
      );
    } catch (error: any) {
      Alert.alert('Failed to save appointment', error.response?.data?.message || error.message);
    } finally {
      setConfirmLoading(false);
    }
  }, [selectedDate, selectedHour, selectedDuration, token, userId, expertId, simulation, categoryId, router]);

  const handleCancel = () => {
    Alert.alert('Cancellation', 'The appointment has been cancelled.', [
      { text: 'OK', onPress: () => router.push('/') },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <Text style={styles.title}>Simulation Summary</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Simulation Details</Text>
          <Text style={styles.cardText}>Field: {simulation?.professionalField?.name || 'N/A'}</Text>
          <Text style={styles.cardText}>Rating: {simulation?.avgRate?.toFixed(1) || 'N/A'}/5</Text>
          <Text style={styles.cardText}>
            Price:{' '}
            {simulation?.price
              ? `$${simulation.price}`
              : simulation?.pricing && selectedDuration
              ? `$${simulation.pricing[selectedDuration]}`
              : 'N/A'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Appointment Details</Text>
          <Text style={styles.cardText}>Date: {format(new Date(selectedDate), 'EEE, MMM dd, yyyy')}</Text>
          <Text style={styles.cardText}>Time: {selectedHour}</Text>
          <Text style={styles.cardText}>Duration: {selectedDuration} minutes</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm} disabled={confirmLoading}>
            <Text style={styles.confirmButtonText}>Confirm</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel} disabled={confirmLoading}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        transparent={true}
        visible={confirmLoading}
        animationType="fade"
        onRequestClose={() => setConfirmLoading(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#FF0000" style={styles.loadingIndicator} />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  contentContainer: { paddingVertical: 20, paddingHorizontal: 15, alignItems: 'stretch' },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 20, color: '#1E1E1E', fontFamily: 'sans-serif' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10, color: '#424242', textAlign: 'center', fontFamily: 'sans-serif' },
  cardText: { fontSize: 14, color: '#757575', textAlign: 'center', marginBottom: 5, fontFamily: 'sans-serif' },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  confirmButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    width: '48%',
    elevation: 2,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  confirmButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14, fontFamily: 'sans-serif' },
  cancelButton: {
    backgroundColor: '#D32F2F',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    width: '48%',
    elevation: 2,
    shadowColor: '#D32F2F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  cancelButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14, fontFamily: 'sans-serif' },
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  loadingOverlay: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  loadingIndicator: { transform: [{ scale: 1.5 }] },
});

export default SimulationSummary;