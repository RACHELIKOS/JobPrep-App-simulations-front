import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSelector } from 'react-redux';
import { RootState } from '@/api/store';
import { Simulation } from '@/types/createSimulationTypas';
import { useRouter } from 'expo-router';
import { GetExpertNameById } from '@/api/redux/services/ExpertService';
import { Ionicons } from '@expo/vector-icons';

const SimulationDetailsScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const simulations = useSelector((state: RootState) => state.simulations.simulations as Simulation[]);
  const simulation = simulations.find(sim => sim._id === id);
  const currentUser = useSelector((state: RootState) => state.user.currentUser);
  const [expertName, setExpertName] = useState<string>('');
  const [loadingExpert, setLoadingExpert] = useState(false);

  useEffect(() => {
    const fetchExpertName = async () => {
      if (simulation?.expertId) {
        setLoadingExpert(true);
        const res = await GetExpertNameById(simulation.expertId);
        setExpertName(res?.name || simulation.expertId);
        setLoadingExpert(false);
      }
    };
    fetchExpertName();
  }, [simulation?.expertId]);

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Ionicons key={`full-${i}`} name="star" size={20} color="#FFD700" />);
    }

    if (hasHalfStar) {
      stars.push(<Ionicons key="half" name="star-half-outline" size={20} color="#FFD700" />);
    }

    const remainingStars = 5 - stars.length;
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Ionicons key={`empty-${i}`} name="star-outline" size={20} color="#FFD700" />);
    }
    return stars;
  };

  const averageRatingValue = simulation?.avgRate ? simulation.avgRate.toFixed(1) : 'N/A';

  const handleOrderPress = () => {
    if (!currentUser || !currentUser._id) {
      router.push({pathname:'/screens/AuthComponent'});
      return;
    }

    if (currentUser.role === 'admin' || currentUser.role === 'expert') {
      Alert.alert(
        "Action Not Allowed",
        "Only regular users can order simulations. Please switch to a user account or log in as a user."
      );
      router.push({pathname: '/', })
      return;
    }
    

    router.push({
      pathname: '/screens/ExpertCalendarUI',
      params: {
        simulation: JSON.stringify(simulation),
        expertId: simulation?.expertId,
        categoryId: simulation?.professionalField._id,
        userId: currentUser._id,
        selectedDuration: simulation?.duration || 30,
      },
    });
  };

  const handleExpertDetails = () => {
    if (simulation) {
      router.push({ pathname: '/expert/[id]', params: { id: simulation.expertId } });
    }
  };

  if (!simulation) {
    return (
      <View style={styles.detailsContainer}>
        <Text style={styles.errorText}>Simulation not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scrollView}>
      <View style={styles.detailsContainer}>
        <Text style={styles.title}>{simulation.professionalField?.name || 'Simulation'}</Text>

        {/* Expert Info Section */}
        <View style={styles.expertSection}>
          <Text style={styles.expertName}>{loadingExpert ? 'Loading expert...' : expertName || 'N/A'}</Text>
          {expertName && expertName !== simulation.expertId && (
            <TouchableOpacity onPress={handleExpertDetails}>
              <Text style={styles.expertDetailsLink}>Details</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Average Rating Section */}
        <View style={styles.ratingSection}>
          <Text style={styles.averageRatingValue}>{averageRatingValue}</Text>
          <View style={styles.ratingStarsContainer}>
            {simulation.avgRate ? renderStars(Number(simulation.avgRate)) : null}
          </View>
        </View>

        {/* Price Row */}
        {simulation.price && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Price:</Text>
            <Text style={styles.value}>${simulation.price}</Text>
          </View>
        )}

        {/* Duration Row */}
        {simulation.duration && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Duration:</Text>
            <Text style={styles.value}>{simulation.duration} min</Text>
          </View>
        )}

        {/* Pricing Options Section */}
        {simulation.pricing && Object.keys(simulation.pricing).length > 0 && (
          <View style={styles.pricingSection}>
            <Text style={styles.sectionHeader}>Pricing Options</Text>
            {Object.entries(simulation.pricing).map(([key, value]) => (
              <View style={styles.pricingOption} key={key}>
                <Text style={styles.optionLabel}>{key}:</Text>
                <Text style={styles.optionValue}>${value}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      {/* Order Simulation Button */}
      <TouchableOpacity style={styles.orderButton} onPress={handleOrderPress}>
        <Text style={styles.orderButtonText}>Order Simulation</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  // Global Styles
  scrollView: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  detailsContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 20,
    marginHorizontal: 10,
    marginTop: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 7,
    elevation: 4,
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 18,
    textAlign: 'center',
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '600',
    color: '#343A40',
    marginBottom: 12,
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
    paddingBottom: 8,
    textAlign: 'center',
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 4,
  },
  label: {
    fontWeight: '600',
    color: '#495057',
    fontSize: 20,
    flexShrink: 0,
  },
  value: {
    color: '#6C757D',
    fontSize: 20,
    flexShrink: 1,
    textAlign: 'right',
  },

  expertSection: {
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  expertName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 8,
  },
  expertDetailsLink: {
    color: '#6C757D',
    textDecorationLine: 'underline',
    fontSize: 15,
    marginTop: 4,
  },

  ratingSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  averageRatingValue: {
    fontSize: 38,
    fontWeight: '800',
    color: '#212529',
    marginBottom: 8,
  },
  ratingStarsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },

  pricingSection: {
    marginTop: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  pricingOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#F1F3F5',
    borderRadius: 8,
  },
  optionLabel: {
    fontWeight: '500',
    color: '#495057',
    fontSize: 19,
  },
  optionValue: {
    color: '#343A40',
    fontSize: 19,
    fontWeight: '600',
  },

  errorText: {
    color: '#DC3545',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 40,
    fontWeight: '500',
  },

  orderButton: {
    backgroundColor: '#FF7F50',
    paddingVertical: 16,
    borderRadius: 12,
    marginHorizontal: 30,
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF7F50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  orderButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default SimulationDetailsScreen;