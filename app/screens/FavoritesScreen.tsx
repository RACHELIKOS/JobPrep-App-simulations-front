import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import axios from 'axios';



import ListExpert from '../expert/ListExpert'; // הנתיב לקובץ שלך
import  {Expert } from '../models';

// import { Expert } from './types'; // אם יש לך טיפוס כזה מוגדר

interface FavoritesScreenProps {
  experts: Expert[]; // כל המומחים שהורדו מראש
}

const didSearch = true;
const didManualSearch = true;
const FavoritesScreen: React.FC<FavoritesScreenProps> = ({

}) => {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const experts: Expert[] = [
    { id: 1, name: "יוסי כהן", location: "תל אביב", price: 90, specialty: "רפואה", rating: 4, phone: "0501234567", image: "https://example.com/image.jpg", experience: 3 },
    { id: 2, name: "רבקה לוי", location: "חיפה", price: 100, specialty: "חינוך", rating: 5, phone: "0502345678", image: "https://example.com/image.jpg", experience: 5 },
    { id: 3, name: "דני שטרית", location: "ירושלים", price: 120, specialty: "הנדסה", rating: 3, phone: "0503456789", image: "https://example.com/image.jpg", experience: 2 },
    { id: 4, name: "גלית אברהם", location: "תל אביב", price: 100, specialty: "רפואה", rating: 2, phone: "0504567890", image: "https://example.com/image.jpg", experience: 4 },
  ];

  useEffect(() => {
    // שליפת מזהי מועדפים מהשרת
    const fetchFavorites = async () => {
      try {
        const mockFavorites = experts.map((expert) => expert.id);
        // const response= experts[2,3]
        // const response = await axios.get('https://your-server.com/api/favorites');
        setFavorites(mockFavorites); // נניח שזה מערך של IDs
      } catch (error) {
        console.error('שגיאה בשליפת מועדפים', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  const favoriteExperts = experts.filter((expert) => favorites.includes(expert.id));

  return (
    <ListExpert
      experts={experts}
      filteredExperts={favoriteExperts}
      didSearch={didSearch}
      didManualSearch={didManualSearch}
    // favorites={favorites}
    // toggleFavorite={toggleFavorite}
    />
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default FavoritesScreen;
