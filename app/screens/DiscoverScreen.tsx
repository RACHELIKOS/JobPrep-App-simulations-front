import { RootState } from "@/api/store";
import { loadUserSession, logInUser } from "@/api/redux/thunks/userThunk";
import { fetchAllSimulations } from '@/api/redux/slices/simulationSlice';
import { loadAllSimulationsCategories } from '@/api/redux/thunks/categoriesThunk';

import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions, FlatList, Image } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useReduxDispatch } from "@/api/store";
import { useRouter } from "expo-router";
import Carousel from 'react-native-reanimated-carousel';

import { Simulation } from '@/types/createSimulationTypas';
import { GetExpertNameById } from "@/api/redux/services/ExpertService";

const { width: screenWidth } = Dimensions.get('window');

const DiscoverScreen = () => {
  const dispatch = useReduxDispatch();

  const currentUserData = useSelector((state: RootState) => state.user.currentUser);
  // const currentUser = useSelector((state: RootState) => state.user?.currentUser);
  const token = useSelector((state: RootState) => state.user?.token);
  const categories = useSelector((state: RootState) => state.categories?.categories || []);
  const simulations = useSelector((state: RootState) => state.simulations.simulations as Simulation[]);
  const simulationsStatus = useSelector((state: RootState) => state.simulations.status);
  const simulationsError = useSelector((state: RootState) => state.simulations.error);
  const [expertNames, setExpertNames] = React.useState<{ [id: string]: string }>({});

  const router = useRouter();

  useEffect(() => {
    dispatch(loadUserSession());
    dispatch(fetchAllSimulations());
    dispatch(loadAllSimulationsCategories()); // טען קטגוריות מהשרת
  }, [dispatch]); // התלות ב-dispatch תקינה, אף שקבוע.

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


  const userName =
    currentUserData && 'userName' in currentUserData
      ? currentUserData.userName
      : 'Guest';

  return (
    <View style={styles.fullScreenContainer}>
      {/* Top Header Section */}
      <View style={[styles.topHeaderBackground, { position: 'relative', zIndex: 1 }]}> {/* הסרתי כל קיבוע */}
        <View style={styles.headerContent}>
          <View>

            <Text style={styles.greetingText}>👋 Hey {userName}</Text>
            <Text style={styles.welcomeText}>Welcome to JobPrep</Text>
          </View>
          {/* Placeholder for Profile Image */}
          <View style={{ alignItems: 'center' }}>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => router.push('/screens/AuthComponent')}
            >
              <Text style={styles.loginButtonText}>Log In</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                currentUserData ? router.push('/(tabs)/account') : router.push('/screens/AuthComponent')
              }
            >
              <Image
                source={{ uri: 'https://www.gravatar.com/avatar/?d=mp&f=y' }}
                style={styles.profileImage}
              />
            </TouchableOpacity>
          </View>



        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollViewContent}>


        <TouchableOpacity
          style={styles.startButtonCard}
          onPress={() => { currentUserData?.role == 'expert' ? router.push('/screens/CategorySelectionScreen') : router.push('/screens/SimulationListScreen') }
          }
        >
          <FontAwesome5 name="rocket" size={24} color="#FFF" style={styles.startButtonIcon} />
          <View style={styles.startButtonTextContainer}>
            <Text style={styles.startButtonTitle}>{
              currentUserData?.role === 'expert' ?
                "Start Creating Simulations:"
                : "Start Your Simulations"
            }
            </Text>
            <Text style={styles.startButtonDescription}>
              {currentUserData?.role == 'expert' ? `Share Your Knowlagde With People` : `Practice with experts in real time`}
            </Text>
          </View>
        </TouchableOpacity>

        <Text style={styles.introText}>
          Boost your confidence, and get professional feedback.
        </Text>

        {/* --- קטגוריות אופקיות כמו בתמונה --- */}
        <View style={{ marginBottom: 25 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, color: '#222' }}>Our Subjects</Text>

            {/* <TouchableOpacity onPress={() => router.push('/screens/SimulationListScreen')}>
              <Text style={{ color: '#f44336', fontWeight: 'bold' }}>See All</Text>
            </TouchableOpacity> */}
          </View>
          {categories.length === 0 && (
            <Text style={{ color: 'red', marginBottom: 10 }}>Error Loading Categories</Text>
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((cat) => (
              <View
                key={cat._id}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: 'rgba(244,67,54,0.18)',
                    borderColor: 'rgba(244,67,54,0.35)',
                  },
                ]}
              >
                <Text style={[
                  styles.categoryChipText,
                  { color: '#f44336', fontWeight: '500' },
                ]}>
                  {cat.name}
                </Text>
                <Text>{ }</Text>
              </View>
            ))}
          </ScrollView>
        </View>
        {/* --- סוף קטגוריות --- */}

        {/* --- סימולציות קרוסלה --- */}
        <View style={{ marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
            <Text style={styles.sectionTitle}>Featured Simulations</Text>
            <TouchableOpacity onPress={() =>
              router.push('/screens/SimulationListScreen')
            }>
              <Text style={{ color: '#f44336', fontWeight: 'bold' }}>See All</Text>
            </TouchableOpacity>
          </View>
          {simulationsStatus === 'loading' && <Text>Loading simulations...</Text>}
          {simulationsStatus === 'failed' && (
            <Text style={{ color: 'red' }}>{simulationsError || 'connection error'}</Text>
          )}
          {simulationsStatus === 'succeeded' && simulations.length > 0 && (
            <Carousel
              width={screenWidth - 60}
              height={160}
              data={simulations.slice(0, 7)}
              renderItem={({ item }) => (
                <View style={styles.simCard}>
                  <Text style={styles.simTitle}>{item.professionalField?.name || 'Simulation'}</Text>

                  {item.expertId && (
                    <Text style={styles.simSubText}>
                      Expert: <Text style={styles.boldText}>{expertNames[item.expertId] || item.expertId}</Text>
                    </Text>
                  )}

                  <Text style={styles.simSubText}>Rating: ⭐ {item.avgRate?.toFixed(1) || 'N/A'}/5</Text>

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
                </View>
              )}
              style={{ alignSelf: 'center' }}
              loop
              autoPlay
              autoPlayInterval={3500}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};


const styles = StyleSheet.create({
  loginButton: {
  marginBottom: 6,
  paddingVertical: 4,
  paddingHorizontal: 12,
  backgroundColor: 'transparent',
},

loginButtonText: {
  color: '#fff',
  fontWeight: 'bold',
  fontSize: 14,
},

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

  simCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 160,
    justifyContent: 'center',
  },

  simTitle: {
    fontWeight: 'bold',
    fontSize: 17,
    color: '#222',
    marginBottom: 6,
  },

  simSubText: {
    color: '#555',
    fontSize: 14,
    marginBottom: 2,
  },

  boldText: {
    fontWeight: '600',
    color: '#333',
  },

  priceContainer: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 8,
  },

  priceTitle: {
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },

  priceTag: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f5f5f5',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginBottom: 4,
  },

  priceDuration: {
    fontSize: 13,
    color: '#444',
  },

  priceValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f44336',
  },

  fullScreenContainer: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  topHeaderBackground: {
    backgroundColor: "#f00",
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: -20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greetingText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
  },
  welcomeText: {
    fontSize: 14,
    color: '#eee',
  },
  profileImage: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchText: {
    color: '#888',
    fontSize: 16,
    flex: 1,
  },
  scrollViewContent: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 50,
  },
  startButtonCard: {
    backgroundColor: '#f44336',
    padding: 20,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 8,
  },
  startButtonIcon: {
    marginRight: 15,
    opacity: 0.8,
  },
  startButtonTextContainer: {
    flex: 1,
  },
  startButtonTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  startButtonDescription: {
    color: '#fff',
    fontSize: 14,
  },
  introText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#555',
    marginBottom: 25,
    textAlign: 'center',
    lineHeight: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    marginTop: 10,
  },
  simulationGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  simulationGridItem: {
    backgroundColor: '#fff',
    width: '48%',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
    alignItems: 'flex-start',
    position: 'relative',
  },
  gridItemIcon: {
    marginBottom: 10,
  },
  simulationGridTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  gridItemOptions: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 5, // Make touch target easier
  },
  showAllButton: {
    backgroundColor: '#FFF3E0', // Very light orange background for the button
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FFCC80', // Lighter orange border
  },
  showAllText: {
    color: '#f44336', // Orange color
    fontWeight: 'bold',
    fontSize: 16,
  },
  bottomNavBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FF9800', // Orange for the bottom bar
    paddingVertical: 15,
    borderRadius: 25, // Very rounded corners
    position: 'absolute',
    bottom: 20, // Distance from bottom
    left: 20,
    right: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  navBarButton: {
    alignItems: 'center',
    flex: 1,
  },
  navBarButtonText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 5,
    fontWeight: '600',
  },
  categoryChip: {
    backgroundColor: '#e0f7fa',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#b2ebf2',
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryChipActive: {
    backgroundColor: '#00796b',
    borderColor: '#004d40',
  },
  categoryChipText: {
    color: '#00796b',
    fontWeight: '500',
    fontSize: 14,
  },
  categoryChipTextActive: {
    color: '#fff',
  },
});

export default DiscoverScreen;