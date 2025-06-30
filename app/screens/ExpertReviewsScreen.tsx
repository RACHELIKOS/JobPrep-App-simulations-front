
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, ActivityIndicator,
  TouchableOpacity, Animated, Easing, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, Stack } from 'expo-router';
import moment from 'moment';
import 'moment/locale/he';

// ממשקים (Interfaces) עבור הנתונים
interface Review {
  _id: string;
  expertId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

type SortOrder = 'newest' | 'oldest';

// --- נתוני מוק (Mock Data) ---
const MOCK_REVIEWS: Review[] = [
  {
    _id: 'rev1',
    expertId: '67ebaef5e14ca8ff14aa23b8',
    reviewerName: 'משה כהן',
    rating: 5,
    comment: 'שירות מצוין! המומחה היה קשוב, מקצועי וסיפק פתרונות יצירתיים לכל הבעיות שהוצגו. מומלץ בחום רב לכל מי שמחפש עזרה אמיתית.',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // לפני 5 ימים
  },
  {
    _id: 'rev2',
    expertId: '67ebaef5e14ca8ff14aa23b8',
    reviewerName: 'שרה לוי',
    rating: 4,
    comment: 'מומחה טוב, עזר לי מאוד עם הבעיה שלי. קצת פחות זמינות ממה שציפיתי, אבל התוצאה הסופית הייתה חיובית.',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // לפני 10 ימים
  },
  {
    _id: 'rev3',
    expertId: 'anotherExpertId',
    reviewerName: 'דוד ישראל',
    rating: 3,
    comment: 'בינוני. ציפיתי ליותר הבנה ופתרונות עמוקים יותר. אולי בפעם הבאה יהיה טוב יותר.',
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), // לפני 20 ימים
  },
  {
    _id: 'rev4',
    expertId: '67ebaef5e14ca8ff14aa23b8',
    reviewerName: 'חנה אברהם',
    rating: 5,
    comment: 'המומחה הטוב ביותר שפגשתי! פשוט מדהים בכל היבט. ידע רחב, סבלנות אין קץ והשקעה מעל ומעבר. מומלץ בחום.',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // אתמול
  },
  {
    _id: 'rev5',
    expertId: '67ebaef5e14ca8ff14aa23b8',
    reviewerName: 'יוסי פרץ',
    rating: 2,
    comment: 'לא קיבלתי מענה מספק לצרכים שלי. ההתקשורת הייתה קשה והרגשתי שלא הובנתי עד הסוף.',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // לפני 15 ימים
  },
  {
    _id: 'rev6',
    expertId: 'anotherExpertId',
    reviewerName: 'גאיה נוף',
    rating: 4,
    comment: 'מקצועית מאוד ויסודית. אשמח להמליץ עליה לאחרים. השיחה איתה היתה נעימה ופוריה.',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // לפני 3 ימים
  },
  {
    _id: 'rev7',
    expertId: '67ebaef5e14ca8ff14aa23b8',
    reviewerName: 'אייל שקד',
    rating: 5,
    comment: 'חוויה מדהימה! קיבלתי את כל העזרה שצריך ואף יותר. יחס אישי ותשומת לב לפרטים. תודה רבה!',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // לפני יומיים
  },
  {
    _id: 'rev8',
    expertId: '67ebaef5e14ca8ff14aa23b8',
    reviewerName: 'נועה בר',
    rating: 3,
    comment: 'בסדר גמור, אבל לא יותר מזה. לא הרגשתי שיצאתי עם תובנות חדשות במיוחד.',
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(), // לפני 25 ימים
  },
  {
    _id: 'rev9',
    expertId: 'anotherExpertId',
    reviewerName: 'ליאור כהן',
    rating: 5,
    comment: 'איש מקצוע מעולה, פתר את הבעיה במהירות וביעילות. אין מילים לתאר כמה אני מרוצה מהשירות.',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // לפני 7 ימים
  },
  {
    _id: 'rev10',
    expertId: '67ebaef5e14ca8ff14aa23b8',
    reviewerName: 'טליה גרין',
    rating: 4,
    comment: 'שירות טוב, אך היה קצת עיכוב בתגובות. סה"כ חוויה חיובית והבעיה נפתרה.',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // לפני 4 ימים
  },
  {
    _id: 'rev11',
    expertId: 'anotherExpertId',
    reviewerName: 'רון אשכנזי',
    rating: 5,
    comment: 'מדהים! פשוט הציל אותי. ידע רחב, סבלנות רבה וגישה שירותית מאין כמוה. תודה ענקית!',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // אתמול
  },
];
// --- סוף נתוני מוק ---

const ITEMS_PER_PAGE = 5; // מספר פריטים לעמוד בדוגמה זו

const ExpertReviewsScreen: React.FC = () => {
  const { expertId, expertName } = useLocalSearchParams<{ expertId: string; expertName: string }>();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest'); // ברירת מחדל: מהחדש לישן

  const fadeAnim = useState(new Animated.Value(0))[0]; // עבור אנימציית פייד-אין של כרטיסים

  // הגדר את המיקום לעברית עבור moment
  moment.locale('he');

  const loadMockReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    fadeAnim.setValue(0); // אפס את האנימציה לפני טעינה חדשה

    // סימולציית טעינה מהשרת
    await new Promise(resolve => setTimeout(resolve, 800)); // סימולציה של עיכוב רשת

    try {
      let processedReviews = [...MOCK_REVIEWS];

      // מיון חוות הדעת
      if (sortOrder === 'newest') {
        processedReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } else {
        processedReviews.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      }

      // חישוב פגינציה
      const totalItems = processedReviews.length;
      const calculatedTotalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

      const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
      const endIndex = startIndex + ITEMS_PER_PAGE;
      const paginatedReviews = processedReviews.slice(startIndex, endIndex);

      setReviews(paginatedReviews);
      setTotalPages(calculatedTotalPages === 0 ? 1 : calculatedTotalPages);

      // הפעל אנימציית פייד-אין לאחר טעינת הנתונים
      Animated.timing(
        fadeAnim,
        {
          toValue: 1,
          duration: 400,
          easing: Easing.ease,
          useNativeDriver: true,
        }
      ).start();

    } catch (e: any) {
      console.error("Failed to load mock reviews:", e);
      setError(`Failed to load reviews: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [currentPage, sortOrder, fadeAnim]);

  useEffect(() => {
    loadMockReviews();
  }, [loadMockReviews]);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prevPage => prevPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prevPage => prevPage - 1);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder(prevOrder => (prevOrder === 'newest' ? 'oldest' : 'newest'));
    setCurrentPage(1);
  };

  // רכיב חוות דעת מפוצל לכרטיס נפרד עבור ארכיטקטורה נקייה ועיצוב משופר
  const ReviewCard: React.FC<{ review: Review }> = ({ review }) => {
    const pressAnim = useState(new Animated.Value(1))[0]; // עבור אנימציית לחיצה

    const handlePressIn = () => {
      Animated.spring(pressAnim, {
        toValue: 0.96,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(pressAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    };

    return (
      <Animated.View style={[styles.reviewCard, { transform: [{ scale: pressAnim }], opacity: fadeAnim }]}>
        <TouchableOpacity
          activeOpacity={0.9} // השפעה פחותה על שקיפות בלחיצה
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => console.log('Review card pressed:', review._id)} // לוגיקה כלשהי בלחיצה
          style={styles.reviewCardTouchArea}
        >
          <View style={styles.reviewHeader}>
            <View style={styles.reviewerInfo}>
              <Text style={styles.reviewerName}>{review.reviewerName}</Text>
              <View style={styles.ratingStars}>
                {[...Array(5)].map((_, i) => (
                  <Ionicons
                    key={i}
                    name={i < review.rating ? 'star' : 'star-outline'}
                    size={18}
                    color="#FFC107" // צבע זהב עשיר יותר
                  />
                ))}
              </View>
            </View>
            <Text style={styles.reviewDate}>{moment(review.createdAt).fromNow()}</Text>
          </View>
          <View style={styles.separator} /> {/* קו מפריד */}
          <Text style={styles.reviewComment}>{review.comment}</Text>
          {/* <Text style={styles.expertIdLabel}>מומחה ID: {review.expertId}</Text> */}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>טוען חוות דעת...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={50} color="#DC3545" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadMockReviews}>
          <Text style={styles.retryButtonText}>נסה שוב</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const displayExpertName = expertName || 'מומחה כללי';

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: `חוות דעת של ${displayExpertName}`,
          headerTitleAlign: 'center',
          headerBackTitleVisible: false,
          headerShown: true,
          headerStyle: {
            backgroundColor: '#007AFF', // כחול בהיר כמו בתמונה
          },
          headerTintColor: '#fff', // צבע טקסט בכותרת עליונה
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      />

      <View style={styles.topControlsContainer}>
        <TouchableOpacity style={styles.sortButton} onPress={toggleSortOrder}>
          <Ionicons name="swap-vertical" size={20} color="#343A40" style={styles.sortIcon} /> {/* צבע כהה יותר לאייקון */}
          <Text style={styles.sortButtonText}>
            מיון: {sortOrder === 'newest' ? 'מהחדש לישן' : 'מהישן לחדש'}
          </Text>
        </TouchableOpacity>
        {/* Placeholder for future filter button? */}
        {/* <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter-outline" size={20} color="#007AFF" />
          <Text style={styles.filterButtonText}>סינון</Text>
        </TouchableOpacity> */}
      </View>

      {reviews.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="chatbox-outline" size={80} color="#CED4DA" />
          <Text style={styles.noReviewsText}>אין עדיין חוות דעת.</Text>
          <Text style={styles.noReviewsSubText}>היה הראשון לשתף את החוויה שלך עם {displayExpertName}!</Text>
          <TouchableOpacity style={styles.writeReviewCta}>
            <Text style={styles.writeReviewCtaText}>כתוב חוות דעת עכשיו</Text>
            <Ionicons name="create-outline" size={20} color="white" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={reviews}
          renderItem={({ item }) => <ReviewCard review={item} />} // משתמשים ברכיב ReviewCard
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<View style={{ height: 80 }} />} // רווח למטה כדי לא להסתיר ע"י הפגינציה
        />
      )}

      {reviews.length > 0 && (
        <View style={styles.paginationContainer}>
          <TouchableOpacity
            onPress={handlePrevPage}
            disabled={currentPage === 1}
            style={[styles.paginationButton, currentPage === 1 && styles.paginationButtonDisabled]}
          >
            <Ionicons name="chevron-forward" size={20} color={currentPage === 1 ? '#ADB5BD' : '#007AFF'} />
            <Text style={[styles.paginationButtonText, currentPage === 1 && styles.paginationButtonTextDisabled]}>הקודם</Text>
          </TouchableOpacity>
          <Text style={styles.pageIndicator}>{currentPage} / {totalPages}</Text>
          <TouchableOpacity
            onPress={handleNextPage}
            disabled={currentPage === totalPages}
            style={[styles.paginationButton, currentPage === totalPages && styles.paginationButtonDisabled]}
          >
            <Text style={[styles.paginationButtonText, currentPage === totalPages && styles.paginationButtonTextDisabled]}>הבא</Text>
            <Ionicons name="chevron-back" size={20} color={currentPage === totalPages ? '#ADB5BD' : '#007AFF'} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5', // רקע בהיר יותר כמו בתמונה ששלחת
    paddingTop: Platform.OS === 'android' ? 0 : 10,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F0F2F5', // רקע בהיר יותר
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6C757D',
  },
  errorText: {
    color: '#DC3545',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
  },
  topControlsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#EAEAEA', // צבע אפור בהיר יותר כמו בתמונה
    borderBottomWidth: 1,
    borderBottomColor: '#DCDCDC', // גבול תחתון עדין
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCDCDC', // צבע אפור בהיר יותר כמו בתמונה
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 }, // צל עדין יותר
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2, // Android shadow
  },
  sortIcon: {
    marginRight: 8,
    transform: [{ scaleX: -1 }]
  },
  sortButtonText: {
    color: '#343A40', // צבע טקסט כהה יותר כדי שיהיה קריא על רקע בהיר
    fontSize: 15,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  reviewCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  reviewCardTouchArea: {
    padding: 18,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  reviewerInfo: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  reviewerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#343A40',
    marginBottom: 4,
  },
  ratingStars: {
    flexDirection: 'row',
    gap: 2,
  },
  separator: {
    height: 1,
    backgroundColor: '#E9ECEF',
    marginVertical: 10,
  },
  reviewComment: {
    fontSize: 15,
    color: '#495057',
    lineHeight: 22,
    marginBottom: 10,
    textAlign: 'right',
  },
  reviewDate: {
    fontSize: 13,
    color: '#868E96',
    textAlign: 'left',
  },
  expertIdLabel: {
    fontSize: 10,
    color: '#ADB5BD',
    textAlign: 'left',
    marginTop: 5,
  },
  noReviewsText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#495057',
    marginTop: 15,
    marginBottom: 8,
    textAlign: 'center',
  },
  noReviewsSubText: {
    fontSize: 15,
    color: '#6C757D',
    marginBottom: 30,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  writeReviewCta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#28A745',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  writeReviewCtaText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  paginationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    minWidth: 100,
    justifyContent: 'center',
  },
  paginationButtonDisabled: {
    backgroundColor: '#E9ECEF',
    opacity: 0.7,
  },
  paginationButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: 'bold',
    marginHorizontal: 5,
  },
  paginationButtonTextDisabled: {
    color: '#ADB5BD',
  },
  pageIndicator: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#495057',
  },
});

export default ExpertReviewsScreen;



// import React, { useState, useEffect, useCallback } from 'react';
// import {
//   View, Text, StyleSheet, ActivityIndicator,
//   TouchableOpacity, Animated, Easing, Platform, Dimensions
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { useLocalSearchParams, Stack } from 'expo-router';
// import moment from 'moment';
// import 'moment/locale/he';

// // ממשקים (Interfaces) עבור הנתונים
// interface Review {
//   _id: string;
//   expertId: string;
//   reviewerName: string;
//   rating: number;
//   comment: string;
//   createdAt: string;
// }

// type SortOrder = 'newest' | 'oldest';

// // --- נתוני מוק (Mock Data) ---
// const MOCK_REVIEWS: Review[] = [
//   {
//     _id: 'rev1',
//     expertId: '67ebaef5e14ca8ff14aa23b8',
//     reviewerName: 'משה כהן',
//     rating: 5,
//     comment: 'שירות מצוין! המומחה היה קשוב, מקצועי וסיפק פתרונות יצירתיים לכל הבעיות שהוצגו. מומלץ בחום רב לכל מי שמחפש עזרה אמיתית.',
//     createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // לפני 5 ימים
//   },
//   {
//     _id: 'rev2',
//     expertId: '67ebaef5e14ca8ff14aa23b8',
//     reviewerName: 'שרה לוי',
//     rating: 4,
//     comment: 'מומחה טוב, עזר לי מאוד עם הבעיה שלי. קצת פחות זמינות ממה שציפיתי, אבל התוצאה הסופית הייתה חיובית.',
//     createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // לפני 10 ימים
//   },
//   {
//     _id: 'rev3',
//     expertId: 'anotherExpertId',
//     reviewerName: 'דוד ישראל',
//     rating: 3,
//     comment: 'בינוני. ציפיתי ליותר הבנה ופתרונות עמוקים יותר. אולי בפעם הבאה יהיה טוב יותר.',
//     createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), // לפני 20 ימים
//   },
//   {
//     _id: 'rev4',
//     expertId: '67ebaef5e14ca8ff14aa23b8',
//     reviewerName: 'חנה אברהם',
//     rating: 5,
//     comment: 'המומחה הטוב ביותר שפגשתי! פשוט מדהים בכל היבט. ידע רחב, סבלנות אין קץ והשקעה מעל ומעבר. מומלץ בחום.',
//     createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // אתמול
//   },
//   {
//     _id: 'rev5',
//     expertId: '67ebaef5e14ca8ff14aa23b8',
//     reviewerName: 'יוסי פרץ',
//     rating: 2,
//     comment: 'לא קיבלתי מענה מספק לצרכים שלי. ההתקשורת הייתה קשה והרגשתי שלא הובנתי עד הסוף.',
//     createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // לפני 15 ימים
//   },
//   {
//     _id: 'rev6',
//     expertId: 'anotherExpertId',
//     reviewerName: 'גאיה נוף',
//     rating: 4,
//     comment: 'מקצועית מאוד ויסודית. אשמח להמליץ עליה לאחרים. השיחה איתה היתה נעימה ופוריה.',
//     createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // לפני 3 ימים
//   },
//   {
//     _id: 'rev7',
//     expertId: '67ebaef5e14ca8ff14aa23b8',
//     reviewerName: 'אייל שקד',
//     rating: 5,
//     comment: 'חוויה מדהימה! קיבלתי את כל העזרה שצריך ואף יותר. יחס אישי ותשומת לב לפרטים. תודה רבה!',
//     createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // לפני יומיים
//   },
//   {
//     _id: 'rev8',
//     expertId: '67ebaef5e14ca8ff14aa23b8',
//     reviewerName: 'נועה בר',
//     rating: 3,
//     comment: 'בסדר גמור, אבל לא יותר מזה. לא הרגשתי שיצאתי עם תובנות חדשות במיוחד.',
//     createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(), // לפני 25 ימים
//   },
//   {
//     _id: 'rev9',
//     expertId: 'anotherExpertId',
//     reviewerName: 'ליאור כהן',
//     rating: 5,
//     comment: 'איש מקצוע מעולה, פתר את הבעיה במהירות וביעילות. אין מילים לתאר כמה אני מרוצה מהשירות.',
//     createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // לפני 7 ימים
//   },
//   {
//     _id: 'rev10',
//     expertId: '67ebaef5e14ca8ff14aa23b8',
//     reviewerName: 'טליה גרין',
//     rating: 4,
//     comment: 'שירות טוב, אך היה קצת עיכוב בתגובות. סה"כ חוויה חיובית והבעיה נפתרה.',
//     createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // לפני 4 ימים
//   },
//   {
//     _id: 'rev11',
//     expertId: 'anotherExpertId',
//     reviewerName: 'רון אשכנזי',
//     rating: 5,
//     comment: 'מדהים! פשוט הציל אותי. ידע רחב, סבלנות רבה וגישה שירותית מאין כמוה. תודה ענקית!',
//     createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // אתמול
//   },
// ];
// // --- סוף נתוני מוק ---

// const ExpertReviewsScreen: React.FC = () => {
//   const { expertId, expertName } = useLocalSearchParams<{ expertId: string; expertName: string }>();

//   const [allReviews, setAllReviews] = useState<Review[]>([]);
//   const [currentReviewIndex, setCurrentReviewIndex] = useState<number>(0);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);
//   const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

//   const fadeAnim = useState(new Animated.Value(0))[0];

//   moment.locale('he');

//   const loadMockReviews = useCallback(async () => {
//     setLoading(true);
//     setError(null);
//     fadeAnim.setValue(0);

//     await new Promise(resolve => setTimeout(resolve, 800));

//     try {
//       let processedReviews = [...MOCK_REVIEWS];

//       if (sortOrder === 'newest') {
//         processedReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
//       } else {
//         processedReviews.sort((a, b) => new Date(a.createdAt).getTime() - new Date(a.createdAt).getTime());
//       }

//       setAllReviews(processedReviews);
//       setCurrentReviewIndex(0);

//       Animated.timing(
//         fadeAnim,
//         {
//           toValue: 1,
//           duration: 400,
//           easing: Easing.ease,
//           useNativeDriver: true,
//         }
//       ).start();

//     } catch (e: any) {
//       console.error("Failed to load mock reviews:", e);
//       setError(`Failed to load reviews: ${e.message}`);
//     } finally {
//       setLoading(false);
//     }
//   }, [sortOrder, fadeAnim]);

//   useEffect(() => {
//     loadMockReviews();
//   }, [loadMockReviews]);

//   const handleNextReview = () => {
//     if (currentReviewIndex < allReviews.length - 1) {
//       setCurrentReviewIndex(prevIndex => prevIndex + 1);
//       fadeAnim.setValue(0);
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 300,
//         easing: Easing.ease,
//         useNativeDriver: true,
//       }).start();
//     }
//   };

//   const handlePrevReview = () => {
//     if (currentReviewIndex > 0) {
//       setCurrentReviewIndex(prevIndex => prevIndex - 1);
//       fadeAnim.setValue(0);
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 300,
//         easing: Easing.ease,
//         useNativeDriver: true,
//       }).start();
//     }
//   };

//   const toggleSortOrder = () => {
//     setSortOrder(prevOrder => (prevOrder === 'newest' ? 'oldest' : 'newest'));
//   };

//   const currentReview = allReviews[currentReviewIndex];

//   // רכיב חוות דעת מפוצל לכרטיס נפרד עבור ארכיטקטורה נקייה ועיצוב משופר
//   const ReviewCard: React.FC<{ review: Review }> = ({ review }) => {
//     const pressAnim = useState(new Animated.Value(1))[0];

//     const handlePressIn = () => {
//       Animated.spring(pressAnim, {
//         toValue: 0.96,
//         useNativeDriver: true,
//       }).start();
//     };

//     const handlePressOut = () => {
//       Animated.spring(pressAnim, {
//         toValue: 1,
//         friction: 3,
//         tension: 40,
//         useNativeDriver: true,
//       }).start();
//     };

//     if (!review) {
//       return null;
//     }

//     return (
//       <Animated.View style={[styles.reviewCard, { transform: [{ scale: pressAnim }], opacity: fadeAnim }]}>
//         <TouchableOpacity
//           activeOpacity={0.9}
//           onPressIn={handlePressIn}
//           onPressOut={handlePressOut}
//           onPress={() => console.log('Review card pressed:', review._id)}
//           style={styles.reviewCardTouchArea}
//         >
//           <View style={styles.reviewHeader}>
//             <Text style={styles.reviewDate}>{moment(review.createdAt).fromNow()}</Text>
//             <View style={styles.reviewerInfo}>
//               <Text style={styles.reviewerName}>{review.reviewerName}</Text>
//               <View style={styles.ratingStars}>
//                 {[...Array(5)].map((_, i) => (
//                   <Ionicons
//                     key={i}
//                     name={i < review.rating ? 'star' : 'star-outline'}
//                     size={18}
//                     color="#FFC107"
//                   />
//                 ))}
//               </View>
//             </View>
//           </View>
//           <View style={styles.separator} />
//           <Text style={styles.reviewComment}>{review.comment}</Text>
//         </TouchableOpacity>
//       </Animated.View>
//     );
//   };

//   if (loading) {
//     return (
//       <View style={styles.centered}>
//         <ActivityIndicator size="large" color="#007AFF" />
//         <Text style={styles.loadingText}>טוען חוות דעת...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={styles.centered}>
//         <Ionicons name="alert-circle-outline" size={50} color="#DC3545" />
//         <Text style={styles.errorText}>{error}</Text>
//         <TouchableOpacity style={styles.retryButton} onPress={loadMockReviews}>
//           <Text style={styles.retryButtonText}>נסה שוב</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   const displayExpertName = expertName || 'מומחה כללי';

//   return (
//     <View style={styles.container}>
//       <Stack.Screen
//         options={{
//           title: `חוות דעת של ${displayExpertName}`,
//           headerTitleAlign: 'center',
//           headerBackTitleVisible: false,
//           headerShown: true,
//           headerStyle: {
//             backgroundColor: '#007AFF',
//           },
//           headerTintColor: '#fff',
//           headerTitleStyle: {
//             fontWeight: 'bold',
//           },
//         }}
//       />

//       <View style={styles.topControlsContainer}>
//         <TouchableOpacity style={styles.sortButton} onPress={toggleSortOrder}>
//           <Ionicons name="swap-vertical" size={20} color="#343A40" style={styles.sortIcon} />
//           <Text style={styles.sortButtonText}>
//             מיון: {sortOrder === 'newest' ? 'מהחדש לישן' : 'מהישן לחדש'}
//           </Text>
//         </TouchableOpacity>
//       </View>

//       {allReviews.length === 0 ? (
//         <View style={styles.centered}>
//           <Ionicons name="chatbox-outline" size={80} color="#CED4DA" />
//           <Text style={styles.noReviewsText}>אין עדיין חוות דעת.</Text>
//           <Text style={styles.noReviewsSubText}>היה הראשון לשתף את החוויה שלך עם {displayExpertName}!</Text>
//           <TouchableOpacity style={styles.writeReviewCta}>
//             <Text style={styles.writeReviewCtaText}>כתוב חוות דעת עכשיו</Text>
//             <Ionicons name="create-outline" size={20} color="white" style={{ marginLeft: 8 }} />
//           </TouchableOpacity>
//         </View>
//       ) : (
//         <View style={styles.reviewAndNavContainer}>
//           <TouchableOpacity
//             style={[styles.navButton, styles.navButtonLeft]}
//             onPress={handlePrevReview}
//             disabled={currentReviewIndex === 0}
//           >
//             <Ionicons
//               name="arrow-forward" // חץ קדימה עבור "הקודם" בעברית
//               size={24}
//               color={currentReviewIndex === 0 ? '#ADB5BD' : '#6C757D'}
//             />
//           </TouchableOpacity>

//           <View style={styles.reviewCardWrapper}>
//             <ReviewCard review={currentReview} />
//           </View>

//           <TouchableOpacity
//             style={[styles.navButton, styles.navButtonRight]}
//             onPress={handleNextReview}
//             disabled={currentReviewIndex === allReviews.length - 1}
//           >
//             <Ionicons
//               name="arrow-back" // חץ אחורה עבור "הבא" בעברית
//               size={24}
//               color={currentReviewIndex === allReviews.length - 1 ? '#ADB5BD' : '#6C757D'}
//             />
//           </TouchableOpacity>
//         </View>
//       )}

//       {allReviews.length > 0 && (
//         <View style={styles.reviewCounterContainer}>
//           <Text style={styles.reviewCounterText}>
//             {currentReviewIndex + 1} / {allReviews.length}
//           </Text>
//         </View>
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F0F2F5', // רקע בהיר יותר כמו בתמונה ששלחת
//     paddingTop: Platform.OS === 'android' ? 0 : 10,
//   },
//   centered: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//     backgroundColor: '#F0F2F5', // רקע בהיר יותר
//   },
//   loadingText: {
//     marginTop: 10,
//     fontSize: 16,
//     color: '#6C757D',
//   },
//   errorText: {
//     color: '#DC3545',
//     fontSize: 18,
//     fontWeight: '600',
//     textAlign: 'center',
//     marginBottom: 20,
//     marginTop: 10,
//   },
//   retryButton: {
//     backgroundColor: '#007AFF',
//     paddingVertical: 12,
//     paddingHorizontal: 25,
//     borderRadius: 25,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 5,
//     elevation: 6,
//   },
//   retryButtonText: {
//     color: 'white',
//     fontSize: 17,
//     fontWeight: 'bold',
//   },
//   topControlsContainer: {
//     flexDirection: 'row',
//     justifyContent: 'flex-start',
//     paddingHorizontal: 15,
//     paddingVertical: 10,
//     backgroundColor: '#EAEAEA', // צבע אפור בהיר יותר כמו בתמונה
//     borderBottomWidth: 1,
//     borderBottomColor: '#DCDCDC', // גבול תחתון עדין
//   },
//   sortButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#DCDCDC', // צבע אפור בהיר יותר כמו בתמונה
//     paddingVertical: 8,
//     paddingHorizontal: 15,
//     borderRadius: 25,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 }, // צל עדין יותר
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 2, // Android shadow
//   },
//   sortIcon: {
//     marginRight: 8,
//     transform: [{ scaleX: -1 }]
//   },
//   sortButtonText: {
//     color: '#343A40', // צבע טקסט כהה יותר כדי שיהיה קריא על רקע בהיר
//     fontSize: 15,
//     fontWeight: '600',
//   },
//   // Container for both the review card and navigation buttons
//   reviewAndNavContainer: {
//     flex: 1, // Take available vertical space
//     flexDirection: 'row', // Arrange children horizontally
//     alignItems: 'center', // Center items vertically
//     justifyContent: 'space-between', // Push buttons to the ends
//     paddingHorizontal: 15, // Padding for the sides of the screen
//   },
//   reviewCardWrapper: {
//     flex: 1, // Allow the card to take up available space
//     marginHorizontal: 10, // Space between card and buttons
//   },
//   reviewCard: {
//     backgroundColor: 'white',
//     borderRadius: 12,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 5,
//     padding: 18, // Padding moved directly to card
//   },
//   reviewCardTouchArea: {
//     // No specific styles needed if padding is on parent
//   },
//   reviewHeader: {
//     flexDirection: 'row-reverse', // כדי שהתאריך יהיה מימין והשם משמאל
//     justifyContent: 'space-between',
//     alignItems: 'flex-start',
//     marginBottom: 10,
//   },
//   reviewerInfo: {
//     flexDirection: 'column', // כדי שהשם והכוכבים יהיו אחד מתחת לשני
//     alignItems: 'flex-end', // ליישור השם והכוכבים לימין
//   },
//   reviewerName: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#343A40',
//     marginBottom: 4,
//     textAlign: 'right', // וודא יישור לימין
//   },
//   ratingStars: {
//     flexDirection: 'row-reverse', // כדי שהכוכבים יתחילו מימין לשמאל
//     gap: 2,
//   },
//   separator: {
//     height: 1,
//     backgroundColor: '#E9ECEF',
//     marginVertical: 10,
//   },
//   reviewComment: {
//     fontSize: 15,
//     color: '#495057',
//     lineHeight: 22,
//     marginBottom: 10,
//     textAlign: 'right', // יישור לימין עבור עברית
//   },
//   reviewDate: {
//     fontSize: 13,
//     color: '#868E96',
//     textAlign: 'right', // וודא יישור לימין
//   },
//   navButton: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     backgroundColor: 'transparent', // שקוף לחלוטין, כמו בתמונה
//     justifyContent: 'center',
//     alignItems: 'center',
//     // ללא צל או גבול כדי להתמזג עם הרקע
//   },
//   navButtonLeft: {
//     // אין צורך במיקום מוחלט, reviewAndNavContainer מטפל בזה
//   },
//   navButtonRight: {
//     // אין צורך במיקום מוחלט, reviewAndNavContainer מטפל בזה
//   },
//   noReviewsText: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#495057',
//     marginTop: 15,
//     marginBottom: 8,
//     textAlign: 'center',
//   },
//   noReviewsSubText: {
//     fontSize: 15,
//     color: '#6C757D',
//     marginBottom: 30,
//     textAlign: 'center',
//     paddingHorizontal: 20,
//   },
//   writeReviewCta: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#28A745',
//     paddingVertical: 14,
//     paddingHorizontal: 30,
//     borderRadius: 30,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.3,
//     shadowRadius: 10,
//     elevation: 8,
//   },
//   writeReviewCtaText: {
//     color: 'white',
//     fontSize: 17,
//     fontWeight: 'bold',
//   },
//   reviewCounterContainer: {
//     alignItems: 'center',
//     paddingVertical: 10,
//     backgroundColor: '#F0F2F5',
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//   },
//   reviewCounterText: {
//     fontSize: 16,
//     color: '#6C757D',
//     fontWeight: 'bold',
//   },
// });

// export default ExpertReviewsScreen;