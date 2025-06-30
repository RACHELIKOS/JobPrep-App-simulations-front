import React, { useState } from 'react';
import { View, FlatList, Text, TouchableOpacity, StyleSheet, Linking, Platform, Dimensions, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@rneui/themed';
import { useRouter } from 'expo-router';
import { addExpertToFavorites } from '../../api/redux/services/FavoriteServer';
import { useSelector } from 'react-redux';
import { Expert } from '../models';

interface ListProps {
  filteredExperts: Expert[];
  experts: Expert[];
  didSearch: boolean;
  didManualSearch: boolean;
}

const ListExpert: React.FC<ListProps> = ({ filteredExperts, experts, didSearch, didManualSearch }) => {
  const router = useRouter();
  const { token, currentUser } = useSelector((state: any) => state.user);
  const userId = currentUser?._id;
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const handlePhonePress = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleFavoritePress = async (expertId: string) => {
    if (!userId) {
      Alert.alert('שגיאה', 'משתמש לא מחובר');
      return;
    }
    if (favoriteIds.includes(expertId)) {
      return;
    }
    try {
      await addExpertToFavorites(expertId, userId, token);
      setFavoriteIds((prev) => {
        const updated = [...prev, expertId];
        console.log('מומחה נוסף למועדפים:', updated);
        return updated;
      });
      Alert.alert('הצלחה', 'המומחה נוסף למועדפים!');
    } catch (error: any) {
      Alert.alert('שגיאה', error?.response?.data?.message || 'שגיאה בהוספה למועדפים');
    }
  };

  // כאן השדה הוא id (ולא _id) לפי המיפוי שלך ב-Redux!
  const dataToRender = filteredExperts.length > 0 ? filteredExperts : experts;
  const screenWidth = Dimensions.get('window').width;
  const isAndroidPhone = Platform.OS === 'android' && screenWidth < 500;

  return (
    <FlatList
      data={dataToRender}
      keyExtractor={(item) => item._id}
      contentContainerStyle={styles.listContentContainer}
      extraData={favoriteIds}
      ListHeaderComponent={
        !didManualSearch && filteredExperts.length === experts.length && experts.length > 0 ? (
          <Text style={styles.listHeader}>Leading Experts</Text>
        ) : null
      }
      renderItem={({ item }) => {
        const specialtiesToRender = Array.isArray(item.specialty)
          ? item.specialty
          : typeof item.specialty === 'string'
            ? [item.specialty]
            : [];

        const isFavorite = favoriteIds.includes(item._id);

        return (

          // <Pressable
          //   style={styles.expertCard}
          //   onPress={() => router.push({ pathname: `/expert/${item._id}`, params: { expert: JSON.stringify(item) } })}
          // >
          <Pressable
            style={styles.expertCard}
            onPress={() =>
              router.push({
                pathname: '/expert/[id]',
                params: { id: item._id, expert: JSON.stringify(item) },
              })
            }
          >

            <TouchableOpacity
              style={styles.heartIcon}
              onPress={(e) => {
                e.stopPropagation && e.stopPropagation();
                handleFavoritePress(item._id);
              }}
            >
              <Ionicons
                name={isFavorite ? "heart" : "heart-outline"}
                size={28}
                color="red"
              />
            </TouchableOpacity>

            <View style={isAndroidPhone ? styles.androidLayout : styles.expertDetailsContainer}>
              {/* שורה עם תמונה + שם */}
              <View style={styles.imageAndNameRow}>
                <Avatar rounded source={{ uri: item.image }} size="medium" containerStyle={styles.avatar} />
                <Text style={styles.expertName}>{item.name}</Text>
              </View>

              {/* שאר הפרטים */}
              <View style={styles.expertInfo}>
                {specialtiesToRender.length > 0 ? (
                  <View style={styles.specialtiesContainer}>
                    {specialtiesToRender.map((specName, index) => (
                      <Text key={index} style={styles.specialtyText}>
                        {specName}{index < specialtiesToRender.length - 1 ? ', ' : ''}
                      </Text>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.specialtyText}>לא צוין מקצוע</Text>
                )}

                <View style={styles.expertDetailss}>
                  <View style={styles.ratingContainer}>
                    {[...Array(5)].map((_, i) => (
                      <Ionicons key={i} name={i < item.rating ? "star" : "star-outline"} size={16} color="gold" />
                    ))}
                  </View>
                
                </View>

               

             
                </View>
              </View>
          </Pressable >
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  listContentContainer: {
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  expertCard: {
    flexDirection: "row",
    padding: 15,
    backgroundColor: "white",
    borderRadius: 8,
    marginVertical: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    alignSelf: 'stretch',
    width: '100%',
    alignItems: 'flex-start',
  },
  expertDetailss: {
    flexDirection: 'row-reverse',
    justifyContent: 'flex-start',
    alignItems: 'center',
    flexWrap: 'nowrap',
    gap: 6,
    marginBottom: 10,
    alignSelf: 'flex-end',
  },
  infoContainer: { flexDirection: "row", alignItems: "center" },
  detailsContainer: { marginLeft: 10 },
  avatar: { width: 50, height: 50, borderRadius: 25, marginLeft: 10 },
  expertName: {
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "right",
    alignSelf: "flex-end",
  },
  expertDetails: { color: "gray", textAlign: "right", alignSelf: "flex-end", },
  ratingContainer: { flexDirection: "row", alignItems: "center", marginVertical: 3 },
  reviewText: { marginLeft: 5, color: "gray", alignSelf: "flex-end", },
  messageText: { color: "green", textAlign: "right" },

  contactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 10,
    marginTop: 10,
    backgroundColor: "#e0e0e0",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  priceText: { color: "black", fontWeight: "bold" },
  phoneButton: { flexDirection: "row", alignItems: "center", padding: 5 },
  phoneText: { marginLeft: 5, color: "blue" },
  messageButton: { flexDirection: "row", alignItems: "center", padding: 5 },
  bubbleWrapper: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    marginVertical: 10,
    paddingHorizontal: 10,
  },
  bubble: {
    backgroundColor: '#d4efd9',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    maxWidth: '70%',
  },
  bubbleText: {
    color: '#444',
    fontSize: 15,
    textAlign: 'right',
    lineHeight: 24,
  },
  bubbleArrow: {
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderLeftWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: '#d4efd9',
    marginLeft: -1,
    marginTop: 14,
  },
  expertDetailsContainer: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    flex: 1,
  },
  expertInfo: {
    flex: 1,
    alignItems: 'flex-end',
    width: '100%',
  },
  listHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'right',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 15,
    color: '#333',
  },
  imageAndNameRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: 8,
  },
  androidLayout: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    width: '100%',
    gap: 8,
  },
  heartIcon: {
    position: 'absolute',
    top: 15,
    left: 15,
    zIndex: 1,
  },
  specialtiesContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    marginTop: 5,
    marginBottom: 5,
    alignSelf: 'flex-end',
  },
  specialtyText: {
    fontSize: 14,
    color: '#666',
    marginRight: 4,
  },
});

export default ListExpert;

