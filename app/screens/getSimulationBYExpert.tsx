import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from "@/api/store";
import { fetchExpertSimulations } from '../../api/redux/services/CreateSimulationServer';
import { Simulation } from '../../types/createSimulationTypas';
import { useLocalSearchParams } from 'expo-router'; // וודא שאתה מייבא את useLocalSearchParams
import { useRouter } from 'expo-router';

type NavigationProp = {
  navigate: (screen: string, params?: any) => void;
};

const ExpertSimulationsScreen: React.FC = () => {
  const { id } = useLocalSearchParams(); // קבל את ה-id מהפרמטרים של ה-URL
  if (!id) {
    return <Text>Loading expert data...</Text>; // או טיפול בשגיאה
  }
  const router = useRouter();
  const navigation = useNavigation<NavigationProp>();
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  // Track selected duration for each simulation by its _id
  const [selectedDurations, setSelectedDurations] = useState<{ [key: string]: number | null }>({});
  const userId = useSelector((state: RootState) => state.user.currentUser?._id);
  // const expertId = '6844af1e926a900d826b4242';
  const expertId = id;

  useEffect(() => {
    const fetchSimulations = async () => {
      try {
        const data = await fetchExpertSimulations(expertId.toString());
        setSimulations(data);
        setLoading(false);
      } catch (err: any) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchSimulations();
  }, [expertId]);

  const handleBookSimulation = (simulation: Simulation) => {
    const selectedDuration = selectedDurations[simulation._id] || simulation.duration;
    if (!selectedDuration && simulation.pricing) {
      Alert.alert('Error', 'Please select a duration');
      return;
    }
    // navigation.navigate('ExpertCalendarUI', {
    //   simulation,
    //   selectedDuration,
    //   userId,
    //   expertId,
    //   categoryId: simulation.professionalField._id,
    // });
    router.push({
      pathname: "/screens/ExpertCalendarUI",
      params: {
        simulation: JSON.stringify(simulation),
        selectedDuration: selectedDuration,
        userId: userId,
        expertId: expertId,
        categoryId: simulation.professionalField._id
      }
    });
  };

  const handleDurationSelect = (simulationId: string, duration: number) => {
    setSelectedDurations((prev) => ({
      ...prev,
      [simulationId]: duration,
    }));
  };

  const renderDurationButtons = (simulation: Simulation) => {
    if (!simulation.pricing) return null;
    return (
      <View style={styles.durationContainer}>
        {Object.entries(simulation.pricing).map(([duration, price]) => (
          <TouchableOpacity
            key={duration}
            style={[
              styles.durationButton,
              selectedDurations[simulation._id] === parseInt(duration) && styles.selectedDurationButton,
            ]}
            onPress={() => handleDurationSelect(simulation._id, parseInt(duration))}
          >
            <Text
              style={[
                styles.durationButtonText,
                selectedDurations[simulation._id] === parseInt(duration) && styles.selectedDurationButtonText,
              ]}
            >
              {duration} min - ${price}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderSimulation = ({ item }: { item: Simulation }) => (
    <View style={styles.simulationItem}>
      <Text style={styles.title}>
        {item.pricing ? 'Custom Duration Simulation' : `Simulation (${item.duration} min)`}
      </Text>
      <Text style={styles.field}>Field: {item.professionalField.name}</Text>
      <Text style={styles.rating}>Rating: {item.avgRate.toFixed(1)}/5</Text>
      {item.price && <Text style={styles.price}>Price: ${item.price}</Text>}
      {renderDurationButtons(item)}
      <TouchableOpacity
        style={styles.bookButton}
        onPress={() => handleBookSimulation(item)}
      >
        <Text style={styles.bookButtonText}>Book Simulation</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (simulations.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>No simulations found for this expert.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={simulations}
        renderItem={renderSimulation}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  list: {
    width: '100%',
  },
  simulationItem: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    marginVertical: 8,
    borderRadius: 8,
    width: '100%',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  field: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  rating: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  price: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  durationContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  durationButton: {
    backgroundColor: '#e0e0e0',
    padding: 8,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedDurationButton: {
    backgroundColor: '#007AFF',
  },
  durationButtonText: {
    fontSize: 14,
    color: '#333',
  },
  selectedDurationButtonText: {
    color: '#fff',
  },
  bookButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
  },
  emptyText: {
    fontSize: 16,
    color: '#333',
  },
});

export default ExpertSimulationsScreen;