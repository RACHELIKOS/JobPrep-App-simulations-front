import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { RootState } from '@/api/store';
import { Simulation } from '@/types/createSimulationTypas';
import { useRouter } from 'expo-router';

import { GetExpertNameById } from "@/api/redux/services/ExpertService";

const SimulationListScreen = () => {
  const router = useRouter();
  const simulations = useSelector((state: RootState) => state.simulations.simulations as Simulation[]);
  const simulationsStatus = useSelector((state: RootState) => state.simulations.status);
  const simulationsError = useSelector((state: RootState) => state.simulations.error);
  const [expertNames, setExpertNames] = React.useState<{ [id: string]: string }>({});


  useEffect(() => {
    const fetchExpertNames = async () => {
      const namesMap: { [id: string]: string } = {};
      const uniqueExpertIds = Array.from(new Set(simulations.map(sim => sim.expertId)));
      await Promise.all(
        uniqueExpertIds.map(async (id) => {
          if (id && !expertNames[id]) {
            const expert = await GetExpertNameById(id);
            if (expert?.name) {
              namesMap[id] = expert.name;
            }
          }
        })
      );
      setExpertNames(prev => ({ ...prev, ...namesMap }));
    };
    if (simulations.length > 0) {
      fetchExpertNames();
    }
  }, [simulations]);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>All Simulations</Text>
      {simulationsStatus === 'loading' && <Text>Loading simulations...</Text>}
      {simulationsStatus === 'failed' && (
        <Text style={{ color: 'red' }}>{simulationsError || 'connection error'}</Text>
      )}
      <FlatList
        data={simulations}
        keyExtractor={item => item._id || Math.random().toString()}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => router.push({ pathname: '/screens/SimulationDetailsScreen', params: { id: item._id } })}>
            <View style={styles.simulationCard}>
              <Text style={styles.simulationTitle}>{item.professionalField?.name || 'Simulation'}</Text>
              {item.expertId && (
                <Text>
                  Expert: <Text>{expertNames[item.expertId] || item.expertId}</Text>
                </Text>
              )}
              <Text>Rating: ⭐ {item.avgRate?.toFixed(1) || 'N/A'}/5</Text>
              {item.pricing && (
                <View style={styles.pricingRow}>
                  {Object.entries(item.pricing).map(([duration, price]) => (
                    <View key={duration} style={styles.priceBadge}>
                      <Text style={styles.priceText}>{duration}m:</Text>
                      <Text style={styles.priceAmount}>${price}</Text>
                    </View>
                  ))}
                </View>
              )}
              {item.duration && <Text style={styles.simulationInfo}>Duration: {item.duration} min</Text>}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={{ color: '#888', textAlign: 'center', marginTop: 30 }}>No simulations found.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  pricingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },

  priceBadge: {
    backgroundColor: '#f44336',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },

  priceText: {
    color: '#fff',
    fontSize: 12,
    marginRight: 4,
  },

  priceAmount: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 20,
    textAlign: 'center',
  },
  simulationCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  simulationTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#222',
    marginBottom: 6,
  },
  simulationInfo: {
    color: '#666',
    fontSize: 14,
  },
});

export default SimulationListScreen;