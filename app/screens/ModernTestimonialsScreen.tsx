import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Dimensions,
  LayoutAnimation,
  UIManager,
  Platform,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SCREEN_WIDTH = Dimensions.get('window').width;

interface Testimonial {
  id: string;
  author: string;
  role: string;
  avatarUrl?: string;
  text: string;
  rating?: number;
}

const testimonialsData: Testimonial[] = [
  {
    id: '1',
    author: 'דנה כהן',
    role: 'מנהלת שיווק, Tech Solutions',
    avatarUrl: 'https://i.pravatar.cc/150?u=danac', // Changed u for different image
    text: 'הפלטפורמה הזו שינתה את האופן בו אנו מנהלים את הפרויקטים שלנו. פשוט מעולה, יעילה ואינטואיטיבית!',
    rating: 5,
  },
  {
    id: '2',
    author: 'יוסי לוי',
    role: 'מפתח בכיר, Innovate Ltd',
    avatarUrl: 'https://i.pravatar.cc/150?u=yossil',
    text: 'קל לשימוש, אינטואיטיבי ומלא בתכונות שימושיות. ממליץ בחום לכל מי שמחפש פתרון איכותי.',
    rating: 4,
  },
  {
    id: '3',
    author: 'מאיה חדד',
    role: 'מעצבת UX/UI, Creative Designs',
    text: 'העיצוב נקי ומודרני, וחווית המשתמש מצוינת. עבודה נהדרת של הצוות, ניכרת חשיבה על כל פרט.',
    rating: 5,
  },
  {
    id: '4',
    author: 'אביתר מור',
    role: 'יזם סטארטאפ',
    avatarUrl: 'https://i.pravatar.cc/150?u=avitarm',
    text: 'כלי חובה לכל עסק קטן שרוצה לגדול. התמיכה מעולה והתוצאות מדברות בעד עצמן.',
    rating: 5,
  },
];

// --- Colors ---
const COLORS = {
  primaryAccent: '#1ABC9C', // טורקיז רענן
  primaryAccentLight: '#E8F8F5', // טורקיז בהיר מאוד לרקעים עדינים
  textPrimary: '#2C3E50',     // כחול-אפור כהה
  textSecondary: '#8E8E93',   // אפור נייטרלי
  screenBackground: '#F4F6F8',// אפור בהיר וקריר
  cardBackground: '#FFFFFF',   // לבן
  starColor: '#FFCB2D',       // צהוב-כתום לכוכבים
  disabledButton: '#BDC3C7',  // אפור בהיר לכפתור לא פעיל
  avatarPlaceholderBG: '#E0E0E0', // רקע פלייסהולדר לאווטאר
  avatarPlaceholderText: '#9E9E9E', // טקסט פלייסהולדר לאווטאר
};

interface TestimonialCardProps {
  testimonial: Testimonial;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({ testimonial }) => {
  const renderStars = (rating?: number) => {
    if (typeof rating !== 'number' || rating < 1 || rating > 5) return null;
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Icon
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={22} // גודל כוכב מעודכן
          color={COLORS.starColor}
          style={styles.starIcon}
        />
      );
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  const getInitials = (name: string) => {
    const nameParts = name.split(' ');
    if (nameParts.length > 1) {
      return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        {testimonial.avatarUrl ? (
          <Image source={{ uri: testimonial.avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarPlaceholderText}>{getInitials(testimonial.author)}</Text>
          </View>
        )}
        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>{testimonial.author}</Text>
          <Text style={styles.authorRole}>{testimonial.role}</Text>
        </View>
      </View>

      <View style={styles.testimonialContent}>
        <Icon name="chatbubble-ellipses-outline" size={28} color={COLORS.primaryAccent} style={styles.quoteMarkIcon} />
        <Text style={styles.testimonialText}>{testimonial.text}</Text>
      </View>

      {testimonial.rating && (
        <View style={styles.ratingContainer}>
          {renderStars(testimonial.rating)}
        </View>
      )}
    </View>
  );
};

const ModernTestimonialsScreen: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }, [currentIndex]);

  if (testimonialsData.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, styles.emptyContainer]}>
          <Text style={styles.emptyText}>אין חוות דעת להצגה כרגע.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentTestimonial = testimonialsData[currentIndex];

  const handlePrevious = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleNext = () => {
    if (currentIndex < testimonialsData.length - 1) setCurrentIndex(currentIndex + 1);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          {/* <Text style={styles.pageTitle}>מה חושבים עלינו?</Text> */}

          <View style={styles.testimonialWrapper}>
            {currentTestimonial && <TestimonialCard testimonial={currentTestimonial} />}
          </View>

          <View style={styles.navigationControls}>
            <TouchableOpacity
              onPress={handlePrevious}
              style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
              disabled={currentIndex === 0}
            >
              <Icon
                name="arrow-forward-outline"
                size={28}
                color={currentIndex === 0 ? COLORS.disabledButton : COLORS.primaryAccent}
              />
            </TouchableOpacity>

            <Text style={styles.progressText}>
              {currentIndex + 1} / {testimonialsData.length}
            </Text>

            <TouchableOpacity
              onPress={handleNext}
              style={[styles.navButton, currentIndex === testimonialsData.length - 1 && styles.navButtonDisabled]}
              disabled={currentIndex === testimonialsData.length - 1}
            >
              <Icon
                name="arrow-back-outline"
                size={28}
                color={currentIndex === testimonialsData.length - 1 ? COLORS.disabledButton : COLORS.primaryAccent}
              />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.screenBackground,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 20, // ריווח עליון ותחתון לגלילה
  },
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyContainer: {
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  pageTitle: {
    fontSize: 32, // גופן גדול יותר
    fontWeight: '700', // משקל מודגש יותר
    color: COLORS.textPrimary,
    marginBottom: 40, // ריווח גדול יותר
    textAlign: 'center',
  },
  testimonialWrapper: {
    width: SCREEN_WIDTH * 0.9,
    minHeight: 320, // גובה מינימלי מוגדל
    justifyContent: 'flex-start', // הצמדה לחלק העליון של ה-wrapper
    marginBottom: 30,
  },
  // --- Card Styles ---
  card: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 20, // פינות מעוגלות יותר
    padding: 25,      // ריווח פנימי אחיד
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 }, // הצללה עדינה יותר
    shadowOpacity: 0.1, // שקיפות הצללה
    shadowRadius: 15,    // רדיוס הצללה
    elevation: 8,
    width: '100%',
  },
  cardHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: 20, // ריווח מתחת לכותרת הכרטיס
  },
  avatar: {
    width: 65, // אווטאר מעט גדול יותר
    height: 65,
    borderRadius: 32.5, // עיגול מושלם
    borderWidth: 2, // מסגרת עדינה
    borderColor: COLORS.primaryAccentLight, // צבע מסגרת תואם
  },
  avatarPlaceholder: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: COLORS.avatarPlaceholderBG,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primaryAccentLight,
  },
  avatarPlaceholderText: {
    color: COLORS.avatarPlaceholderText,
    fontSize: 22, // גופן גדול יותר לראשי תיבות
    fontWeight: '600',
  },
  authorInfo: {
    flex: 1,
    marginRight: 15, // ריווח בין האווטאר לטקסט
    alignItems: 'flex-start',
  },
  authorName: {
    fontSize: 18, // גופן גדול יותר
    fontWeight: '700', // מודגש
    color: COLORS.textPrimary,
    textAlign: 'right',
    marginBottom: 4, // ריווח קטן
  },
  authorRole: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  testimonialContent: {
    flexDirection: 'row-reverse', // אייקון מימין לטקסט
    alignItems: 'flex-start', // יישור לחלק העליון
    marginBottom: 20,
  },
  quoteMarkIcon: {
    marginRight: 0, // ללא מרווח נוסף מימין לאייקון (בגלל ה-padding של הטקסט)
    marginLeft: 10, // מרווח משמאל לאייקון
    marginTop: 2,   // יישור אנכי עדין עם הטקסט
  },
  testimonialText: {
    flex: 1, // הטקסט יתפוס את שאר המקום
    fontSize: 16,
    color: COLORS.textPrimary,
    lineHeight: 26, // גובה שורה מרווח יותר
    textAlign: 'right',
    fontStyle: 'normal', // ניתן להחזיר ל-italic אם רוצים
  },
  ratingContainer: {
    flexDirection: 'row-reverse',
    justifyContent: 'flex-start',
    marginTop: 15, // ריווח מעל הכוכבים
  },
  starsContainer: {
    flexDirection: 'row-reverse',
  },
  starIcon: {
    marginLeft: 3,
  },
  // --- Navigation Styles ---
  navigationControls: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between', // פיזור שווה
    width: SCREEN_WIDTH * 0.7, // רוחב אזור הניווט
    marginTop: 10, // ריווח מעל הניווט
  },
  navButton: {
    padding: 12, // ריווח פנימי לכפתור
    borderRadius: 25, // כפתורים עגולים יותר
    // ניתן להוסיף רקע עדין אם רוצים: backgroundColor: COLORS.primaryAccentLight,
  },
  navButtonDisabled: {
    // אין צורך בסטייל ספציפי אם הצבע של האייקון משתנה
  },
  progressText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '600', // משקל מעט מודגש
    minWidth: 50, // רוחב מינימלי למניעת קפיצות
    textAlign: 'center',
  },
});

export default ModernTestimonialsScreen;





// import React from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   Image,
//   SafeAreaView,
//   Dimensions,
//   ScrollView,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/Ionicons';
// import FeatherIcon from 'react-native-vector-icons/Feather'; // עבור אייקון הדגל

// const SCREEN_WIDTH = Dimensions.get('window').width;

// // הגדרת הממשק (interface) עבור חוות דעת
// interface Testimonial {
//   id: string;
//   author: string;
//   role?: string; // תפקיד לא מוצג במפורש בתמונה הראשונה, אך נשמר לגמישות
//   avatarUrl?: string;
//   text: string;
//   rating?: number;
//   date: string; // שדה תאריך נוסף
//   likes?: number; // לייקים (כפתור אגודל למעלה)
//   dislikes?: number; // דיסלייקים (כפתור אגודל למטה)
//   comments?: number; // תגובות (אייקון צ'אט)
// }

// // נתוני חוות הדעת לדוגמה
// const testimonialsData: Testimonial[] = [
//   {
//     id: '1',
//     author: 'ליאת', // שם מתוך התמונה המקורית
//     role: '0 חוות דעת', // תפקיד מתוך התמונה המקורית
//     avatarUrl: 'https://i.ibb.co/L5k6v7V/liat-avatar.png', // תמונה חלופית לאווטאר של ליאת. החלף לכתובת האמיתית אם יש לך.
//     text: 'מועדון הצמרת הישראלית ברפואה והיא בראש ובראשונה עבור כל מטופל ומטופלת והתמחות האנדוקרינית היא היא מבוקשות ביותר בעולם ועדיין מטופלת בחולים עם צניעות וענווה',
//     rating: 5, // דירוג מתוך התמונה
//     date: '17/7/2020', // תאריך מתוך התמונה
//     likes: 30, // כמות לייקים מתוך התמונה
//     dislikes: 2, // כמות דיסלייקים מתוך התמונה
//     comments: 0, // כמות תגובות מתוך התמונה
//   },
//   // ניתן להוסיף כאן חוות דעת נוספות אם תרצה להשתמש בהן בעתיד, למשל אם תחליט להחזיר את מנגנון הניווט.
// ];

// // --- צבעים ---
// const COLORS = {
//   primaryAccent: '#5A5A5A', // אפור כהה יותר לאלמנטים ראשיים, קרוב לתמונה
//   textPrimary: '#2C3E50', // טקסט כהה
//   textSecondary: '#8E8E93', // טקסט אפור למידע משני
//   screenBackground: '#F4F6F8', // רקע בהיר
//   cardBackground: '#FFFFFF', // רקע כרטיס לבן
//   starColor: '#FFCB2D', // צהוב לכוכבים
//   avatarPlaceholderBG: '#E0E0E0', // רקע פלייסר לאווטאר
//   avatarPlaceholderText: '#9E9E9E', // טקסט פלייסר לאווטאר
//   borderLight: '#E0E0E0', // קו הפרדה בהיר
//   redFlag: '#E74C3C', // עבור אייקון דיווח (דגל)
//   greenLike: '#2ECC71', // עבור אגודל למעלה
//   redDislike: '#E74C3C', // עבור אגודל למטה
// };

// interface TestimonialCardProps {
//   testimonial: Testimonial;
// }

// const TestimonialCard: React.FC<TestimonialCardProps> = ({ testimonial }) => {
//   // פונקציה לרינדור כוכבי הדירוג
//   const renderStars = (rating?: number) => {
//     if (typeof rating !== 'number' || rating < 1 || rating > 5) return null;
//     const stars = [];
//     for (let i = 1; i <= 5; i++) {
//       stars.push(
//         <Icon
//           key={i}
//           name={i <= rating ? 'star' : 'star-outline'} // כוכב מלא או ריק
//           size={18} // גודל כוכב קטן יותר כמו בתמונה
//           color={COLORS.starColor}
//           style={styles.starIcon}
//         />
//       );
//     }
//     return <View style={styles.starsContainer}>{stars}</View>;
//   };

//   // פונקציה להפקת ראשי תיבות לשם, אם אין תמונת אווטאר
//   const getInitials = (name: string) => {
//     const nameParts = name.split(' ');
//     if (nameParts.length > 1) {
//       return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase();
//     }
//     return name.substring(0, 2).toUpperCase();
//   };

//   return (
//     <View style={styles.card}>
//       {/* אזור הכותרת (אווטאר, שם, תפקיד/תאריך) */}
//       <View style={styles.cardHeader}>
//         {/* פרטי המחבר והדירוג */}
//         <View style={styles.authorInfo}>
//           <Text style={styles.authorName}>{testimonial.author}</Text>
//           <View style={styles.roleAndDate}>
//             <Text style={styles.roleText}>{testimonial.role}</Text>
//             <Text style={styles.dateText}> | {testimonial.date}</Text>
//           </View>
//           {/* הדירוג נמצא מתחת לשם וליד התאריך בתמונה המקורית */}
//           {testimonial.rating && (
//             <View style={styles.ratingContainer}>
//               {renderStars(testimonial.rating)}
//               <Text style={styles.ratingNumber}>{testimonial.rating}</Text>
//             </View>
//           )}
//         </View>
//         {/* תמונת האווטאר או פלייסר */}
//         {testimonial.avatarUrl ? (
//           <Image source={{ uri: testimonial.avatarUrl }} style={styles.avatar} />
//         ) : (
//           <View style={styles.avatarPlaceholder}>
//             <Text style={styles.avatarPlaceholderText}>{getInitials(testimonial.author)}</Text>
//           </View>
//         )}
//       </View>

//       {/* תוכן חוות הדעת (הטקסט) */}
//       <Text style={styles.testimonialText}>{testimonial.text}</Text>

//       {/* קו הפרדה */}
//       <View style={styles.separator} />

//       {/* כפתורי פעולה */}
//       <View style={styles.actionButtonsContainer}>
//         {/* כפתור דיווח */}
//         <TouchableOpacity style={styles.actionButton}>
//           <FeatherIcon name="flag" size={18} color={COLORS.redFlag} />
//           <Text style={styles.actionButtonText}>דיווח</Text>
//         </TouchableOpacity>

//         {/* כפתור תגובה */}
//         <TouchableOpacity style={styles.actionButton}>
//           <Icon name="chatbox-outline" size={18} color={COLORS.textSecondary} />
//           {testimonial.comments !== undefined && <Text style={styles.actionButtonText}>{testimonial.comments} תגובה</Text>}
//         </TouchableOpacity>

//         {/* כפתורי לייקים/דיסלייקים */}
//         <View style={styles.likesDislikesContainer}>
//           <TouchableOpacity style={styles.likeDislikeButton}>
//             <Icon name="thumbs-up-outline" size={18} color={COLORS.greenLike} />
//             {testimonial.likes !== undefined && <Text style={styles.likeDislikeCount}>{testimonial.likes}</Text>}
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.likeDislikeButton}>
//             <Icon name="thumbs-down-outline" size={18} color={COLORS.redDislike} />
//             {testimonial.dislikes !== undefined && <Text style={styles.likeDislikeCount}>{testimonial.dislikes}</Text>}
//           </TouchableOpacity>
//         </View>
//       </View>
//     </View>
//   );
// };

// const ModernTestimonialsScreen: React.FC = () => {
//   // נציג רק את חוות הדעת הראשונה כדי לשכפל את הכרטיס הבודד מהתמונה המקורית.
//   const displayTestimonial = testimonialsData[0];

//   if (!displayTestimonial) {
//     return (
//       <SafeAreaView style={styles.safeArea}>
//         <View style={[styles.container, styles.emptyContainer]}>
//           <Text style={styles.emptyText}>אין חוות דעת להצגה כרגע.</Text>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <ScrollView contentContainerStyle={styles.scrollContainer}>
//         <View style={styles.container}>
//           {/* הכותרת "מה חושבים עלינו?" הוסרה כדי להתאים לעיצוב של כרטיס בודד. ניתן להחזיר אם זה חלק מרשימה. */}
//           <View style={styles.testimonialWrapper}>
//             <TestimonialCard testimonial={displayTestimonial} />
//           </View>

//           {/* פקדי הניווט הוסרו כדי להתאים לתצוגת הכרטיס הבודד */}
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: COLORS.screenBackground,
//   },
//   scrollContainer: {
//     flexGrow: 1,
//     justifyContent: 'center',
//     paddingVertical: 20,
//   },
//   container: {
//     flex: 1,
//     alignItems: 'center',
//     paddingHorizontal: 20,
//   },
//   emptyContainer: {
//     justifyContent: 'center',
//   },
//   emptyText: {
//     fontSize: 18,
//     color: COLORS.textSecondary,
//     textAlign: 'center',
//   },
//   testimonialWrapper: {
//     width: SCREEN_WIDTH * 0.9,
//     minHeight: 280, // גובה מינימלי מותאם
//     justifyContent: 'flex-start',
//     marginBottom: 20,
//   },
//   // --- עיצוב כרטיס ---
//   card: {
//     backgroundColor: COLORS.cardBackground,
//     borderRadius: 8, // פינות מעוגלות פחות, כמו בתמונה
//     padding: 15, // ריווח פנימי מותאם
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.15,
//     shadowRadius: 4,
//     elevation: 4,
//     width: '100%',
//   },
//   cardHeader: {
//     flexDirection: 'row-reverse', // מימין לשמאל עבור עברית
//     alignItems: 'flex-start', // יישור למעלה של הכותרת
//     marginBottom: 10,
//   },
//   avatar: {
//     width: 50, // אווטאר קטן יותר
//     height: 50,
//     borderRadius: 25, // עיגול מושלם
//     marginLeft: 10, // רווח משמאל לאווטאר
//   },
//   avatarPlaceholder: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     backgroundColor: COLORS.avatarPlaceholderBG,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: 10,
//   },
//   avatarPlaceholderText: {
//     color: COLORS.avatarPlaceholderText,
//     fontSize: 18,
//     fontWeight: '600',
//   },
//   authorInfo: {
//     flex: 1,
//     alignItems: 'flex-end', // יישור טקסט לימין
//   },
//   authorName: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: COLORS.textPrimary,
//     textAlign: 'right',
//     marginBottom: 2,
//   },
//   roleAndDate: {
//     flexDirection: 'row-reverse', // תפקיד ותאריך מימין לשמאל
//     alignItems: 'center',
//     marginBottom: 4, // רווח קטן מתחת
//   },
//   roleText: {
//     fontSize: 13,
//     color: COLORS.textSecondary,
//     textAlign: 'right',
//     marginRight: 0, // אין רווח
//   },
//   dateText: {
//     fontSize: 13,
//     color: COLORS.textSecondary,
//     textAlign: 'right',
//     marginRight: 0, // אין רווח
//   },
//   ratingContainer: {
//     flexDirection: 'row-reverse', // כוכבים ודירוג מימין לשמאל
//     alignItems: 'center',
//     justifyContent: 'flex-end', // יישור לימין
//   },
//   starsContainer: {
//     flexDirection: 'row-reverse', // הכוכבים עצמם מימין לשמאל
//     marginLeft: 5, // רווח בין כוכבים למספר הדירוג
//   },
//   starIcon: {
//     marginLeft: 2, // כוכבים קרובים יותר
//   },
//   ratingNumber: {
//     fontSize: 14,
//     color: COLORS.textSecondary,
//     fontWeight: '600',
//   },
//   testimonialText: {
//     fontSize: 15,
//     color: COLORS.textPrimary,
//     lineHeight: 22, // גובה שורה מותאם
//     textAlign: 'right', // יישור לימין עבור עברית
//     marginBottom: 15, // רווח לפני קו ההפרדה
//   },
//   separator: {
//     height: 1,
//     backgroundColor: COLORS.borderLight,
//     width: '100%',
//     marginBottom: 10,
//   },
//   actionButtonsContainer: {
//     flexDirection: 'row-reverse', // כפתורים מימין לשמאל
//     justifyContent: 'space-between', // פיזור רווח שווה
//     alignItems: 'center',
//     paddingHorizontal: 5,
//   },
//   actionButton: {
//     flexDirection: 'row-reverse', // אייקון וטקסט מימין לשמאל
//     alignItems: 'center',
//     paddingVertical: 5,
//     paddingHorizontal: 8,
//   },
//   actionButtonText: {
//     fontSize: 13,
//     color: COLORS.textSecondary,
//     marginRight: 5, // רווח בין אייקון לטקסט
//   },
//   likesDislikesContainer: {
//     flexDirection: 'row-reverse', // אגודלים למעלה/למטה מימין לשמאל
//     alignItems: 'center',
//   },
//   likeDislikeButton: {
//     flexDirection: 'row-reverse',
//     alignItems: 'center',
//     marginLeft: 15, // רווח בין כפתור לייק לדיסלייק
//   },
//   likeDislikeCount: {
//     fontSize: 13,
//     color: COLORS.textSecondary,
//     marginRight: 5,
//   },
// });

// export default ModernTestimonialsScreen;

// export default ModernTestimonialsScreen;
