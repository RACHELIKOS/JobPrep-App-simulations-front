import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, Linking, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from 'expo-router';

import { GetExpertById } from '@/api/redux/services/ExpertService';

import { getSimulationsByExpertId, Simulation } from '@/api/redux/services/SimulationService';
import { fetchAllCategories, getCategoryNameFromListById } from '@/api/redux/services/CategoryServer';
import { GetOrderedSimulationsByExpertId } from '@/api/redux/services/OrderedSimulationsService';
import { OrderedSimulation } from '@/types/orderedSimulationType';

const OneExpert: React.FC = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [parsedExpert, setParsedExpert] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [simLoading, setSimLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [reviews, setReviews] = useState<{ comment: string }[]>([]); // Changed to only store comment

  const [isCvExpanded, setIsCvExpanded] = useState(false);
  const [isReviewsExpanded, setIsReviewsExpanded] = useState(false);

  useEffect(() => {
    if (!id) {
      setParsedExpert(null);
      setLoading(false);
      setSimulations([]);
      setSimLoading(false);
      return;
    }
    GetExpertById(id)
      .then((data) => {
        setParsedExpert(data);
        setLoading(false);
      })
      .catch(() => {
        setParsedExpert(null);
        setLoading(false);
      });
    // Fetch simulations for this expert
    setSimLoading(true);
    getSimulationsByExpertId(id)
      .then((sims) => {
        setSimulations(sims);
        setSimLoading(false);
      })
      .catch(() => {
        setSimulations([]);
        setSimLoading(false);
      });
    // Fetch all categories for mapping
    fetchAllCategories().then(setCategories).catch(() => setCategories([]));
    // Fetch reviews/comments from ordered simulations
    GetOrderedSimulationsByExpertId(id).then((orderedSims: any) => {
      let simHistory: OrderedSimulation[] = [];
      if (orderedSims && Array.isArray(orderedSims)) {
        simHistory = orderedSims;
      } else if (orderedSims && Array.isArray(orderedSims.simulationHistory)) {
        simHistory = orderedSims.simulationHistory;
      }
      if (simHistory.length > 0) {
        // Only extract the comment, ignore rating and date
        const extractedReviews = simHistory
          .filter(sim => sim.comment && sim.comment.trim() !== '')
          .map(sim => ({
            comment: sim.comment
          }));
        setReviews(extractedReviews);
      } else {
        setReviews([]);
      }
    });
  }, [id]);

  if (loading) {
    return <Text style={styles.loadingText}>Loading expert details...</Text>;
  }

  if (!id) {
    return <Text style={styles.errorText}>Error: No expert ID found in URL.</Text>;
  }

  if (!parsedExpert) {
    return <Text style={styles.errorText}>Error: Expert not found.</Text>;
  }

  const name = `${parsedExpert?.firstName || ''} ${parsedExpert?.lastName || ''}`.trim() || "John Doe"; // Default to "John Doe"
  const backgroundImage = parsedExpert?.profilPicture || "https://via.placeholder.com/1200x800/1E90FF/FFFFFF?text=Expert+Background"; // Use original image for background
  const profileImage = parsedExpert?.profilPicture || "https://via.placeholder.com/150"; // Circular image for the cutout
  const linkedinUrl = parsedExpert?.linkedinUrl || ''; // Keep LinkedIn URL, but we'll place it elsewhere if not in the main image overlay

  const rating = parsedExpert?.avgRate || 0;
  const yearsOfExperience = parsedExpert?.yearsOfExperience || parsedExpert?.yearsOfExperience === 0 ? parsedExpert.yearsOfExperience : undefined;
  const professionalFieldIds = parsedExpert?.professionalFields || [];
  const professionalFieldNames = professionalFieldIds
    .map((id: string) => getCategoryNameFromListById(categories, id))
    .filter((name: string) => name && name !== 'Unknown Category'); // Changed back to English default

  const experienceText = yearsOfExperience !== undefined
    ? ` with ${yearsOfExperience} years of experience`
    : '';

  const professionalFieldsText = professionalFieldNames.length
    ? ` in ${professionalFieldNames.join(', ')}`
    : ''; // Empty string if no fields, so it doesn't add "Unknown Category" to description

  const description = `Cybersecurity expert${experienceText}${professionalFieldsText}.`;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Top section: Background Image with overlayed content (Name, Description, Buttons, Circular Profile) */}
      <View style={styles.topSection}>
        <Image source={{ uri: backgroundImage }} style={styles.topSectionImage} blurRadius={5} />
        {/* Overlay Content */}
        <View style={styles.topSectionOverlay}>
          <Image source={{ uri: profileImage }} style={styles.topProfileImage} />
          <Text style={styles.overlayName}>{name}</Text>
          <Text style={styles.overlayDescription}>{description}</Text>
         
        </View>
      </View>

      {/* LinkedIn Link - Placed below Contact Info if it exists */}
      {linkedinUrl ? (
        <TouchableOpacity style={styles.linkedinLinkButton} onPress={() => Linking.openURL(linkedinUrl)}>
          <Ionicons name="logo-linkedin" size={20} color="#0077B5" style={styles.linkedinLinkIcon} />
          <Text style={styles.linkedinLinkText}>Visit LinkedIn Profile</Text>
        </TouchableOpacity>
      ) : null}

      {/* Reviews and Stars from the original image */}
      <View style={styles.reviewsRatingSection}>
        <View style={styles.ratingStarsContainer}>
          {[...Array(5)].map((_, i) => (
            <Ionicons key={i} name={i < rating ? 'star' : 'star-outline'} size={24} color="gold" />
          ))}
          <Text style={styles.ratingValueText}>({rating.toFixed(1)})</Text>
        </View>
      </View>

      {/* Simulations section */}
      <View style={styles.simulationsSection}> {/* Changed alignItems here */}
        <Text style={styles.simulationsTitle}>Simulations</Text> {/* Removed marginLeft here */}
        {simLoading ? (
          <Text style={styles.loadingText}>Loading simulations...</Text>
        ) : simulations.length === 0 ? (
          <Text style={styles.errorText}>No simulations found for this expert.</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.simulationsList}>
            {simulations.map((sim) => (
              <TouchableOpacity
                key={sim._id}
                style={styles.simulationCard}
                onPress={() => {
                  router.push({ pathname: '/screens/SimulationDetailsScreen', params: { id: sim._id } });
                }}
              >
                <View style={styles.simulationCardContent}>
                  <Text style={styles.simulationCardTitle}>
                    {getCategoryNameFromListById(
                      categories,
                      typeof sim.professionalField === 'string'
                        ? sim.professionalField
                        : sim.professionalField?._id || ''
                    ) || 'Simulation'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {/* CV Section - styled exactly like the image */}
      <View style={styles.collapsibleSection}>
        <TouchableOpacity onPress={() => setIsCvExpanded(!isCvExpanded)} style={styles.collapsibleHeader}>
          <Text style={styles.collapsibleHeaderText}>CV</Text>
          <Ionicons name={isCvExpanded ? 'chevron-up' : 'chevron-down'} size={24} color="#000" />
        </TouchableOpacity>
        {isCvExpanded && (
          <View style={styles.collapsibleContent}>
            <Text style={styles.contentPlaceholderText}>CV content will appear here.</Text>
            {/* You would render the actual CV content here */}
          </View>
        )}
      </View>

      {/* Reviews Section - styled exactly like the image */}
      <View style={styles.collapsibleSection}>
        <TouchableOpacity onPress={() => setIsReviewsExpanded(!isReviewsExpanded)} style={styles.collapsibleHeader}>
          <Text style={styles.collapsibleHeaderText}>Reviews</Text>
          <Ionicons name={isReviewsExpanded ? 'chevron-up' : 'chevron-down'} size={24} color="#000" />
        </TouchableOpacity>
        {isReviewsExpanded && (
          <View style={styles.collapsibleContent}>
            {reviews.length === 0 ? (
              <Text style={styles.contentPlaceholderText}>No reviews available.</Text>
            ) : (
              reviews.map((review, idx) => (
                <View key={idx} style={{ marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 12 }}>
                  <Text style={{ fontWeight: 'bold', color: '#333' }}>{review.comment}</Text>
                </View>
              ))
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#f5f5f5", // Light grey background
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 40,
    fontSize: 18,
    color: '#6C757D',
    textAlign: 'center',
  },
  errorText: {
    marginTop: 40,
    fontSize: 18,
    color: '#DC3545',
    textAlign: 'center',
  },
  topSection: {
    width: '100%',
    height: 300,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  topSectionImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  topSectionOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.3)', // Semi-transparent dark overlay for text readability
  },
  topProfileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: 'white',
    marginBottom: 10,
  },
  overlayName: {
    fontSize: Platform.OS === 'android' ? 20 : 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
    textAlign: 'center',
  },
  overlayDescription: {
    fontSize: 16,
    color: 'white',
    marginTop: 5,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 10,
  },
  bookNowButtonOrange: {
    backgroundColor: '#f00', // The specified light orange/white color
    paddingVertical: 8,
    paddingHorizontal: 25,
    borderRadius: 20,
    marginHorizontal: 8,
  },
  bookNowButtonOrangeText: {
    color: 'white', // Dark text for visibility on light background
    fontSize: 16,
    fontWeight: 'bold',
  },
  contactInfoSection: {
    width: '95%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    alignItems: 'flex-start',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  contactIcon: {
    marginRight: 10,
  },
  contactText: {
    fontSize: 16,
    color: '#333',
  },
  priceText: {
    fontSize: 15,
    color: '#333',
    textAlign: 'left',
    marginTop: 10,
    fontWeight: 'bold',
  },
  linkedinLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: '#E0E0E0',
    borderRadius: 5,
    width: '95%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  linkedinLinkIcon: {
    marginRight: 8,
  },
  linkedinLinkText: {
    color: '#0077B5',
    fontSize: 16,
    fontWeight: '600',
  },
  reviewsRatingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    width: '95%',
  },
  reviewsCountText: {
    fontSize: 16,
    color: '#666',
    textDecorationLine: 'underline',
    marginRight: 10,
  },
  ratingStarsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingValueText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 5,
  },
  simulationsSection: {
    marginTop: 32,
    width: '100%',
    alignItems: 'center', // Changed from 'flex-start' to 'center'
    // Removed paddingLeft: 8 here
  },
  simulationsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    // Removed marginLeft: 8 here
    textAlign: 'center', // Explicitly center the text if needed
  },
  simulationsList: {
    flexGrow: 0,
    minHeight: 80,
    width: '100%', // Ensure it takes full width for horizontal scroll
    paddingHorizontal: 8, // Add padding back to the scroll view for content spacing
  },
  simulationCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginRight: 12,
    padding: 16,
    minWidth: 140,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  simulationCardContent: {
    alignItems: 'center',
  },
  simulationCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  collapsibleSection: {
    width: '95%',
    backgroundColor: 'white',
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 5,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  collapsibleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  collapsibleHeaderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  collapsibleContent: {
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  contentPlaceholderText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});

export default OneExpert;