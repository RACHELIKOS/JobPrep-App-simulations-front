import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, StyleSheet, Alert } from 'react-native';
import axios from 'axios';
import ListExpert from '../expert/ListExpert'; 
import { Expert } from '../../types/types';
import { useSelector } from 'react-redux';
import { useLocalSearchParams } from 'expo-router';
import { removeExpertFromFavorites } from '../../api/redux/services/FavoriteServer';
import { baseUrl } from '../Key';
const didSearch = true;
const didManualSearch = true;

const FavoritesAndPersonalized = () => {
  const [expertsToShow, setExpertsToShow] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);

  // שליפת כל המומחים מה-redux (כמו ב-SearchPage)
  const expertsFromRedux = useSelector((state: any) => state.expert.arr || []);
  const { token, currentUser } = useSelector((state: any) => state.user);
  const userId = currentUser?._id;
  const params = useLocalSearchParams();
  const mode = params.mode as 'favorites' | 'personalized';
  // פונקציית מיפוי מומחה למבנה אחיד (אם צריך)
  const mapExpert = (expert: any): Expert => ({
    _id: expert._id || expert.id || '',
    firstName: expert.firstName || '',
    lastName: expert.lastName || '',
    password: expert.password, // optional
    email: expert.email || '',
    role: expert.role || 'expert',
    professionalFields: Array.isArray(expert.professionalFields)
      ? expert.professionalFields
      : [],
    avgRate: expert.avgRate ?? expert.rating ?? 0,
    yearsOfExperience: expert.yearsOfExperience ?? expert.experience ?? 0,
    pricing: expert.pricing || {},
    location: expert.location || '',
    phone: expert.phone || '',
    profilPicture: expert.profilePicture || expert.profilPicture || expert.image || expert.imageUrl || '',
    name: expert.name || `${expert.firstName || ''} ${expert.lastName || ''}`.trim(),
    specialty: Array.isArray(expert.specialty)
      ? expert.specialty
      : expert.specialty
      ? [expert.specialty]
      : [],
    price: expert.price ?? expert.pricing?.["60"] ?? 0,
    rating: expert.rating ?? expert.avgRate ?? 0,
    experience: expert.experience ?? expert.yearsOfExperience ?? 0,
    linkedinUrl: expert.linkedinUrl || '',
    availability: expert.availability || [],
    documents: expert.documents || [],
    documentsUsageApproved: expert.documentsUsageApproved ?? false,
  });
  

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (!userId) throw new Error('משתמש לא מחובר');
        if (mode === 'favorites') {
          // שליפת מזהי מומחים מועדפים מהשרת
          const favRes = await axios.get(
            `${baseUrl}user/${userId}/yourFavorite`,
            token
              ? { headers: { Authorization: `Bearer ${token}` } }
              : undefined
          );
          const favoriteIds = favRes.data.favoriteExperts || [];

          // סינון מומחים מועדפים מתוך המומחים מה-redux + מיפוי למבנה אחיד
          const favorites = expertsFromRedux
            .filter((expert: any) => favoriteIds.includes(expert._id?.toString()))
            .map(mapExpert);

          setExpertsToShow(favorites);
        } else if (mode === 'personalized') {
          // כאן אפשר להמשיך לשלוף מהשרת או לסנן מה-redux לפי הצורך שלך
          const res = await axios.get(
            `${baseUrl}user/${userId}/personalized`,
            token
              ? { headers: { Authorization: `Bearer ${token}` } }
              : undefined
          );
          // גם כאן נבצע מיפוי למבנה אחיד
          const personalized = (res.data.personalizedExperts || []).map(mapExpert);
          setExpertsToShow(personalized);
        }
      } catch (error) {
        console.error('שגיאה בשליפת נתונים', error);
        Alert.alert('שגיאה', 'אירעה שגיאה בשליפת נתונים');
        setExpertsToShow([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [mode, userId, token, expertsFromRedux]);

  const headerText =
    mode === 'favorites' ? 'My Favorite Experts' : 'Recommended for You';

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.header}>{headerText}</Text>
      {expertsToShow.length === 0 ? (
        <Text style={{ textAlign: 'center', marginTop: 30, color: 'gray' }}>
          לא נמצאו מומחים להצגה
        </Text>
      ) : (
        <ListExpert
          experts={expertsToShow}
          filteredExperts={expertsToShow}
          didSearch={didSearch}
          didManualSearch={didManualSearch}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
  },
});

export default FavoritesAndPersonalized;