
import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
  Modal,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Checkbox from "expo-checkbox";
import { Picker } from "@react-native-picker/picker";
import ListExpert from "../expert/ListExpert";
import { Expert } from "../.././types/types"; // ודא ייבוא המודל המעודכן!
import { useReduxDispatch, useReduxSelector } from "@/api/store";
import { useDispatch, useSelector } from "react-redux";
import { fetchExpert } from "@/api/redux/slices/ExpertSlice";
// ייבוא הפונקציות המעודכנות
import { fetchAllCategories, getCategoryNameFromListById, Category } from "@/api/redux/services/CategoryServer";

const SearchPage = () => {
  const dispatch = useReduxDispatch();
  const {
    arr: expertsFromRedux,
    loading: expertsLoading,
    error: expertsError,
  } = useSelector((state: any) => state.expert);

  const [expertName, setExpertName] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [specialty, setSpecialty] = useState<string>("");

  const [selectedPrices, setSelectedPrices] = useState<number[]>([]);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedRatings, setSelectedRatings] = useState<number[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<
    number | undefined
  >(undefined);

  const [filteredExperts, setFilteredExperts] = useState<Expert[]>([]);
  const [didSearch, setDidSearch] = useState(false);
  const [didManualSearch, setDidManualSearch] = useState(false);

  const [showFilterOptions, setShowFilterOptions] = useState<boolean>(false);
  const [triggerSearch, setTriggerSearch] = useState<number>(0);

  // מצב חדש לאחסון כל הקטגוריות שנשלפו
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState<boolean>(false);
  const [categoriesError, setCategoriesError] = useState<Error | null>(null);

  const windowWidth = Dimensions.get("window").width;
  const isSmallDevice = windowWidth < 600;

  // טעינה ראשונית של מומחים
  useEffect(() => {
    dispatch(fetchExpert());
  }, [dispatch]);

  // טעינה ראשונית של כל הקטגוריות
  useEffect(() => {
    const loadAllCategories = async () => {
      setCategoriesLoading(true);
      try {
        const fetchedCats = await fetchAllCategories();
        setAllCategories(fetchedCats);
        setCategoriesError(null);
      } catch (err: any) {
        setCategoriesError(err);
        console.error("Failed to load all categories:", err);
      } finally {
        setCategoriesLoading(false);
      }
    };
    loadAllCategories();
  }, []);

  // פונקציית מיפוי הנתונים הגולמיים למבנה Expert מלא
  const mapRawExpertToExpert = useCallback((rawExpert: any): Expert | null => {
    if (!rawExpert || !rawExpert._id) {
      console.warn("מדלג על נתוני מומחה לא חוקיים:", rawExpert);
      return null;
    }

    const priceValue = rawExpert.pricing?.['60'] || 0;

    // השתמש ב-getCategoryNameFromListById כדי לקבל את השמות
    const allSpecialtyNames: string[] = (rawExpert.professionalFields || []).map((id: string) => {
      // העבר את רשימת כל הקטגוריות (allCategories)
      return getCategoryNameFromListById(allCategories, id);
    });

    return {
      _id: rawExpert._id,
      firstName: rawExpert.firstName,
      lastName: rawExpert.lastName,
      email: rawExpert.email,
      professionalFields: rawExpert.professionalFields || [], // שמור את ה-IDs המקוריים לצרכי סינון אם צריך
      avgRate: rawExpert.avgRate || 0,
      yearsOfExperience: rawExpert.yearsOfExperience || 0,
      pricing: rawExpert.pricing || {},

      location: rawExpert.location || 'לא צוין',
      phone: rawExpert.phone || 'לא זמין',
      image: rawExpert.image || 'https://via.placeholder.com/150',

      name: `${rawExpert.firstName} ${rawExpert.lastName}`,
      specialty: allSpecialtyNames, // עכשיו זה מערך של שמות!
      price: priceValue,
      rating: rawExpert.avgRate || 0,
      experience: rawExpert.yearsOfExperience || 0,
      availability: rawExpert.availability,
      documentsUsageApproved: rawExpert.documentsUsageApproved,
    };
  }, [allCategories]); // תלוי ב-allCategories

  // useEffect המטפל בטעינה ראשונית של המומחים ומיפויים
  useEffect(() => {
    // נריץ את המיפוי רק אם המומחים נטענו והקטגוריות נטענו בהצלחה
    if (expertsFromRedux && expertsFromRedux.length > 0 && allCategories.length > 0) {
      const mappedExperts = expertsFromRedux
        .map(mapRawExpertToExpert)
        .filter(Boolean) as Expert[];

      setFilteredExperts(mappedExperts);
      setDidSearch(false); // מאפס את מצב החיפוש בהתחלה
    } else if (!expertsLoading && !categoriesLoading && expertsFromRedux.length === 0) {
      setFilteredExperts([]);
      setDidSearch(false);
    }
  }, [expertsFromRedux, allCategories, mapRawExpertToExpert, expertsLoading, categoriesLoading]);

  // useEffect המופעל בכל פעם שאחד מקריטריוני הסינון או ה-triggerSearch משתנים.
  useEffect(() => {
    // נריץ חיפוש רק אם המומחים נטענו והקטגוריות נטענו
    if (expertsFromRedux && expertsFromRedux.length > 0 && allCategories.length > 0) {
      const mappedExperts = expertsFromRedux
        .map(mapRawExpertToExpert)
        .filter(Boolean) as Expert[];
      runSearch(mappedExperts);
    }
  }, [
    triggerSearch,
    selectedPrices,
    selectedSpecialties,
    selectedRatings,
    selectedExperience,
    expertName,
    location,
    specialty,
    expertsFromRedux,
    mapRawExpertToExpert,
    allCategories, // תלוי גם בכל הקטגוריות
  ]);

  // חישוב מקצועות ייחודיים (שמות) לתצוגה בפילטרים
  const uniqueSpecialties = useMemo(() => {
    if (allCategories.length === 0) return [];
    // פשוט השתמש ברשימת כל הקטגוריות כדי לקבל את השמות הייחודיים
    return Array.from(new Set(allCategories.map(cat => cat.name))).sort();
  }, [allCategories]);

  // חישוב מחירים ייחודיים
  const uniquePrices = useMemo(() => {
    if (!expertsFromRedux) return [];
    const prices = expertsFromRedux.flatMap((expert: any) =>
      // ודא שהערכים מומרים למספרים וסנן ערכים לא חוקיים
      Object.values(expert.pricing || {}).map(value => Number(value)).filter(value => !isNaN(value))
    );

    // כאן התיקון: הצהר במפורש על הטיפוס של המערך לאחר המרה ל-Set בחזרה למערך.
    // זה אומר ל-TypeScript שהאיברים במערך הזה הם בוודאות מספרים.
    const uniqueNumericPrices: number[] = Array.from(new Set(prices));

    // כעת TypeScript יודע ש-a ו-b הם מספרים
    return uniqueNumericPrices.sort((a, b) => a - b);
  }, [expertsFromRedux]);
  const togglePriceSelection = (price: number) => {
    setSelectedPrices((prev) =>
      prev.includes(price)
        ? prev.filter((item) => item !== price)
        : [...prev, price]
    );
  };
  const toggleSpecialtySelection = (specName: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(specName)
        ? prev.filter((item) => item !== specName)
        : [...prev, specName]
    );
  };

  const toggleRatingSelection = (rating: number) => {
    setSelectedRatings((prev) =>
      prev.includes(rating)
        ? prev.filter((item) => item !== rating)
        : [...prev, rating]
    );
  };

  const runSearch = useCallback((baseExperts: Expert[] = expertsFromRedux
    .map(mapRawExpertToExpert)
    .filter(Boolean) as Expert[]) => {
    let currentFilteredExperts = [...baseExperts];

    if (expertName.trim() !== "") {
      currentFilteredExperts = currentFilteredExperts.filter((expert) =>
        expert.name.toLowerCase().includes(expertName.toLowerCase())
      );
    }

    if (location.trim() !== "") {
      currentFilteredExperts = currentFilteredExperts.filter((expert) =>
        expert.location?.toLowerCase().includes(location.toLowerCase())
      );
    }

    if (specialty.trim() !== "") {
      currentFilteredExperts = currentFilteredExperts.filter((expert) =>
        expert.specialty.some(s => s.toLowerCase().includes(specialty.toLowerCase()))
      );
    }

    if (selectedSpecialties.length > 0) {
      currentFilteredExperts = currentFilteredExperts.filter((expert) => {
        return expert.specialty.some(expertSpecName => selectedSpecialties.includes(expertSpecName));
      });
    }

    if (selectedPrices.length > 0) {
      currentFilteredExperts = currentFilteredExperts.filter((expert) =>
        selectedPrices.includes(expert.price)
      );
    }

    if (selectedRatings.length > 0) {
      currentFilteredExperts = currentFilteredExperts.filter((expert) =>
        selectedRatings.some((selectedRating) => expert.rating >= selectedRating)
      );
    }

    if (selectedExperience !== undefined) {
      currentFilteredExperts = currentFilteredExperts.filter(
        (expert) => expert.experience >= selectedExperience
      );
    }

    setFilteredExperts(currentFilteredExperts);
    setDidSearch(true);
  }, [
    expertName,
    location,
    specialty,
    selectedSpecialties,
    selectedPrices,
    selectedRatings,
    selectedExperience,
    expertsFromRedux, // תלוי בנתוני המומחים המקוריים
    mapRawExpertToExpert // תלוי בפונקציית המיפוי
  ]);

  const handleSearchButtonPress = () => {
    setDidManualSearch(true);
    setTriggerSearch((prev) => prev + 1);
  };

  const applyFiltersAndCloseModal = () => {
    handleSearchButtonPress(); // הפעל חיפוש
    setShowFilterOptions(false);
  };

  const resetFiltersAndCloseModal = () => {
    setExpertName("");
    setLocation("");
    setSpecialty("");
    setSelectedPrices([]);
    setSelectedSpecialties([]);
    setSelectedRatings([]);
    setSelectedExperience(undefined);
    setDidSearch(false);
    setDidManualSearch(false); // Reset manual search flag

    // Reset filteredExperts to all mapped experts
    if (expertsFromRedux && allCategories.length > 0) {
      const mappedExperts = expertsFromRedux
        .map(mapRawExpertToExpert)
        .filter(Boolean) as Expert[];
      setFilteredExperts([...mappedExperts]);
    } else {
      setFilteredExperts([]);
    }
    setShowFilterOptions(false);
  };


  if (expertsLoading || categoriesLoading) { // הצג טעינה גם בזמן אחזור שמות קטגוריות
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading Categories And Experts...</Text>
      </View>
    );
  }

  if (expertsError || categoriesError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          Error Loading Details:{" "}
          {(expertsError?.message || categoriesError?.message) ||
            "Try Again Later."}
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            dispatch(fetchExpert());
            // Optionally refetch categories if that also failed
            const loadAllCategories = async () => {
              setCategoriesLoading(true);
              try {
                const fetchedCats = await fetchAllCategories();
                setAllCategories(fetchedCats);
                setCategoriesError(null);
              } catch (err: any) {
                setCategoriesError(err);
                console.error("Failed to load all categories:", err);
              } finally {
                setCategoriesLoading(false);
              }
            };
            loadAllCategories();
          }}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled" // עוזר לשמור על מקלדת פתוחה במקרים מסוימים
    >
      <View style={styles.mainContainer}>
        <View style={styles.searchHeader}>
          <View style={styles.allSearchInputsRow}>
            <View style={[styles.searchInputContainer, styles.flexInput]}>
              <TextInput
                style={styles.mainSearchInput}
                placeholder="שם..."
                placeholderTextColor="#888"
                value={expertName}
                onChangeText={setExpertName}
                underlineColorAndroid="transparent"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Ionicons name="search" size={20} color="#555" style={styles.searchIcon} />
            </View>
            <View style={[styles.searchInputContainer, styles.flexInput]}>
              <TextInput
                style={styles.mainSearchInput}
                placeholder="מקצוע..."
                placeholderTextColor="#888"
                value={specialty}
                onChangeText={setSpecialty}
                underlineColorAndroid="transparent"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Ionicons name="search" size={20} color="#555" style={styles.searchIcon} />
            </View>
          </View>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.filterButtonWithText}
              onPress={() => setShowFilterOptions(true)}
            >
              <Ionicons name="options" size={24} color="#555" />
              <Text style={styles.filterButtonText}>Sorting Options</Text>
            </TouchableOpacity>

          </View>
        </View>

        {/* Modal לסינון מתקדם */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showFilterOptions}
          onRequestClose={() => {
            setShowFilterOptions(false);
          }}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPressOut={() => setShowFilterOptions(false)}
          >
            <View style={styles.modalContainer} onStartShouldSetResponder={() => true}>
              <View style={styles.modalGrabber} />
              <ScrollView style={styles.modalScrollView}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalSectionTitle}>Sort By Category(tags)</Text>
                  <View style={styles.tagContainer}>
                    {uniqueSpecialties.map((spec) => (
                      <TouchableOpacity
                        key={spec}
                        style={[
                          styles.tagButton,
                          selectedSpecialties.includes(spec) &&
                          styles.tagButtonSelected,
                        ]}
                        onPress={() => toggleSpecialtySelection(spec)}
                      >
                        <Text
                          style={[
                            styles.tagButtonText,
                            selectedSpecialties.includes(spec) &&
                            styles.tagButtonTextSelected,
                          ]}
                        >
                          {spec}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalSectionTitle}>Years Of Experience</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={selectedExperience}
                      onValueChange={(itemValue) =>
                        setSelectedExperience(itemValue)
                      }
                      style={styles.pickerStyle}
                      itemStyle={styles.pickerItemStyle}
                    >
                      <Picker.Item label="All Years Of Experience" value={undefined} />
                      <Picker.Item label="1 Year Or More" value={1} />
                      <Picker.Item label="2 Years Or More" value={2} />
                      <Picker.Item label="3 Years Or More" value={3} />
                      <Picker.Item label="4 Years Or More" value={5} />
                      <Picker.Item label="10 Years Or More" value={10} />
                    </Picker>
                  </View>

                  <Text style={styles.modalSectionTitle}>Price</Text>
                  <View style={styles.tagContainer}>
                    {uniquePrices.map((price) => (
                      <TouchableOpacity
                        key={price}
                        style={[
                          styles.tagButton,
                          selectedPrices.includes(price) &&
                          styles.tagButtonSelected,
                        ]}
                        onPress={() => togglePriceSelection(price)}
                      >
                        <Text
                          style={[
                            styles.tagButtonText,
                            selectedPrices.includes(price) &&
                            styles.tagButtonTextSelected,
                          ]}
                        >
                          ₪{price}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalSectionTitle}>Rating</Text>
                  <View style={styles.ratingContainer}>
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <View key={rating} style={styles.ratingOption}>
                        <Checkbox
                          value={selectedRatings.includes(rating)}
                          onValueChange={() => toggleRatingSelection(rating)}
                          color={selectedRatings.includes(rating) ? '#007AFF' : undefined}
                        />
                        <View style={styles.starsContainer}>
                          {Array.from({ length: rating }).map((_, i) => (
                            <Ionicons
                              key={i}
                              name="star"
                              size={18}
                              color="#FFD700"
                            />
                          ))}
                          {rating < 5 &&
                            Array.from({ length: 5 - rating }).map((_, i) => (
                              <Ionicons
                                key={`empty-${i}`}
                                name="star-outline"
                                size={18}
                                color="#ccc"
                              />
                            ))}
                          <Text style={styles.ratingText}>{rating} And More</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </ScrollView>

              <View style={styles.modalActionButtons}>
                <TouchableOpacity
                  style={styles.modalResetButton}
                  onPress={resetFiltersAndCloseModal}
                >
                  <Text style={styles.modalResetButtonText}>Reset</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalApplyButton}
                  onPress={applyFiltersAndCloseModal}
                >
                  <Text style={styles.modalApplyButtonText}>Start Sorting</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* תוצאות חיפוש */}
        <View
          style={[
            styles.contentContainer,
            isSmallDevice && styles.contentContainerColumn,
          ]}
        >
          {didSearch && filteredExperts.length === 0 ? (
            <View style={styles.noResultsContainer}>
              <Text style={styles.noResultsText}>
                No experts were found that match your filter.
              </Text>
            </View>
          ) : !didSearch && filteredExperts.length === 0 && !expertsLoading && !categoriesLoading ? (
            <View style={styles.noResultsContainer}>
              <Text style={styles.noResultsText}>
                Start a search or select filters to find experts.
              </Text>
            </View>
          ) : (
            <ListExpert
              filteredExperts={filteredExperts}
              experts={expertsFromRedux || []}
              didSearch={didSearch}
              didManualSearch={didManualSearch}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  searchHeader: {
    flexDirection: "column",
    alignItems: "stretch",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  allSearchInputsRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  searchInputContainer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    paddingRight: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  flexInput: {
    flex: 1,
    marginHorizontal: 4,
  },
  mainSearchInput: {
    flex: 1,
    height: 40,
    paddingHorizontal: 10,
    fontSize: 14,
    textAlign: "right",
    backgroundColor: "transparent",
    borderWidth: 0,
    borderColor: "transparent",
  },
  searchIcon: {
    paddingLeft: 5,
  },
  buttonsContainer: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 5,
  },
  searchButton: {
    backgroundColor: "#202020",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 15,
    alignItems: "center",
  },
  searchButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  filterButtonWithText: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  filterButtonText: {
    fontSize: 16,
    color: "#555",
    marginRight: 8,
    fontWeight: "500",
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  contentContainerColumn: {
    flexDirection: "column",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 30 : 20,
    maxHeight: "80%",
    width: "100%",
    alignSelf: "center",
  },
  modalGrabber: {
    width: 60,
    height: 5,
    backgroundColor: "#e0e0e0",
    borderRadius: 2.5,
    alignSelf: "center",
    marginBottom: 15,
  },
  modalScrollView: {
    flexGrow: 1,
  },
  modalContent: {},
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    marginTop: 20,
    textAlign: "right",
    color: "#333",
  },
  tagContainer: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    marginBottom: 10,
  },
  tagButton: {
    backgroundColor: "#f2f2f2",
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginHorizontal: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  tagButtonSelected: {
    backgroundColor: "#202020",
    borderColor: "#202020",
  },
  tagButtonText: {
    color: "#555",
    fontSize: 14,
    textAlign: "right",
  },
  tagButtonTextSelected: {
    color: "white",
  },
  // pickerContainer: {
  //   backgroundColor: "#f2f2f2",
  //   borderRadius: 8,
  //   marginBottom: 15,
  //   overflow: "hidden",
  // },
  pickerContainer: {
    backgroundColor: "#fff", // לבן
    borderRadius: 8,
    marginBottom: 15,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e0e0e0", // אפור בהיר
  },
  pickerStyle: {
    height: 40,
    width: "100%",
    color: "#333",
    backgroundColor: "transparent",
    ...(Platform.OS === "android" && {
      paddingHorizontal: 10,
      borderRadius: 8,
    }),
  },
  pickerItemStyle: {
    textAlign: "right",
    writingDirection: "rtl",
    color: "#333",
    ...(Platform.OS === "android" && {
      fontSize: 16,
      height: 40,
    }),
  },
  ratingContainer: {
    marginBottom: 10,
    alignItems: "flex-end", // יישור לימין
  },
  ratingOption: {
    flexDirection: "row-reverse", // כיוון מימין לשמאל
    alignItems: "center",
    paddingVertical: 8,
    width: "100%",
  },
  starsContainer: {
    flexDirection: "row-reverse", // כוכבים מימין לשמאל
    marginLeft: 10,
    alignItems: "center",
  },
  ratingText: {
    fontSize: 14,
    color: "#333",
    marginRight: 8,
  },
  modalActionButtons: {
    flexDirection: "row-reverse", // כפתורים מימין לשמאל
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 10,
  },
  modalResetButton: {
    flex: 1,
    backgroundColor: "#e0e0e0",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginLeft: 10, // רווח משמאל לכפתור איפוס
  },
  modalResetButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#555",
  },
  modalApplyButton: {
    flex: 1,
    backgroundColor: "#202020",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginRight: 10, // רווח מימין לכפתור החל
  },
  modalApplyButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: "white",
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  noResultsText: {
    fontSize: 18,
    color: "#888",
    textAlign: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f8f8',
  },
  errorText: {
    fontSize: 18,
    color: 'red',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SearchPage;