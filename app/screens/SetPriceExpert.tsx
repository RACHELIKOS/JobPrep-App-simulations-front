import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { AntDesign, FontAwesome5 } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useReduxDispatch } from '@/api/store';

import { createAndStoreNewSimulation } from '@/api/redux/thunks/simulationsThunk';

const SetPriceExpert = () => {
  const { categoryId, categoryName } = useLocalSearchParams();
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [simulationData, setSimulationData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const router = useRouter();
  const dispatch = useReduxDispatch();

  const durations = [
    { label: '30 min', value: length, setValue: setLength },
    { label: '45 min', value: width, setValue: setWidth },
    { label: '60 min', value: height, setValue: setHeight },
  ];

  const handleSave = () => {
    if (!categoryId) {
      console.warn("missing categoryId");
      return;
    }
    //check if all fields empty
    if (length.trim() === '' && width.trim() === '' && height.trim() === '') {
      setErrorMessage("Please set a price for at least one time slot.");
      return;
    }
    setErrorMessage('');

    const newSim = {
      expertId: "106003424866479134209",
      professionalField: String(categoryId),
      pricing: {
        30: Number(length),
        45: Number(width),
        60: Number(height),
      },
    };
    dispatch(createAndStoreNewSimulation(newSim));
    setSimulationData(newSim);
    setShowModal(true);
    // router.push('/screens/ExpertSimulationDetails')
    // Alert.alert()
  };

  const handleConfirm = () => {
    setShowModal(false);
    router.push('/');
  };

  const handleCancel = () => {
    setHeight('');
    setLength('');
    setWidth('');
  }


  return (
    <>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => router.back()}>
          <AntDesign name="arrowleft" size={24} color="black" />
        </TouchableOpacity>

        <Text style={styles.title}>Create Your New Simulation</Text>
        <FontAwesome5 name="laptop-code" size={40} color='#f44336' />
        <Text style={styles.categoryName}>{categoryName}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Set the simualtion's pricing</Text>
          <Text style={styles.cardSubtitle}>Fill in required fileds</Text>

          <View style={styles.inputRow}>
            {durations.map((duration, index) => {
              const isSelected = selectedCard === duration.label;
              return (
                <TouchableOpacity
                  key={duration.label}
                  style={[
                    styles.inputWrapper,
                    isSelected && styles.selectedWrapper,
                  ]}
                  onPress={() => setSelectedCard(duration.label)}
                  activeOpacity={0.9}
                >
                  <Text
                    style={[
                      styles.label,
                      isSelected && styles.highlightLabel,
                    ]}
                  >
                    {duration.label}
                  </Text>

                  <TextInput
                    style={[
                      styles.input,
                      isSelected && styles.highlightInput,
                    ]}
                    keyboardType="numeric"
                    value={duration.value}
                    onChangeText={duration.setValue}
                    placeholder=""
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {errorMessage !== '' && (
            <Text style={styles.errorText}>{errorMessage}</Text>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => handleCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal visible={showModal} transparent animationType='fade'>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Simulation Saved!</Text>
            {simulationData && (
              <View>
                <Text style={styles.modalText}>{categoryName}</Text>
                <Text style={styles.modalText}>30 min: {simulationData.pricing[30]}₪</Text>
                <Text style={styles.modalText}>45 min: {simulationData.pricing[45]}₪</Text>
                <Text style={styles.modalText}>60 min: {simulationData.pricing[60]}₪</Text>
              </View>
            )}
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={handleConfirm} style={styles.modalYes}>
                <Text style={styles.modalYesText}>Yes</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setShowModal(false)} style={styles.modalNo}>
                <Text style={styles.modalNoText}>No</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
export default SetPriceExpert;

const styles = StyleSheet.create({
  selectedWrapper: {
    borderColor: '#f44336',
    borderWidth: 2,
    borderRadius: 10,
    padding: 5,
    transform: [{ scale: 1.05 }],
    backgroundColor: '#fff',
    elevation: 4,
  },
  highlightLabel: {
    color: '#f44336',
    fontWeight: '600',
  },
  highlightInput: {
    borderColor: '#f44336',
    color: '#f44336',
    fontWeight: '600',
  },

  container: {
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 16,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 5,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  inputWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  heightWrapper: {
    borderColor: '#f44336',
    borderWidth: 2,
    borderRadius: 10,
    padding: 5,
  },
  label: {
    fontSize: 14,
    marginBottom: 4,
    color: '#555',
  },

  input: {
    width: 60,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    textAlign: 'center',
    fontSize: 16,
  },

  multiply: {
    fontSize: 18,
    fontWeight: '600',
    marginHorizontal: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  cancelText: {
    color: '#555',
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: "#f00",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  saveText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
    color: "#f00",
    textAlign: 'center',
  },
  modalText: {
    fontSize: 16,
    marginVertical: 2,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  modalYes: {
    backgroundColor: "#f00",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalNo: {
    backgroundColor: '#ccc',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalYesText: {
    color: 'white',
    fontWeight: '600',
  },
  modalNoText: {
    color: 'black',
    fontWeight: '600',
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
  },
});