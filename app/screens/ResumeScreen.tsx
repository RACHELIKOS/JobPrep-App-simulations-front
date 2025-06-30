// import React from "react";

// import { TouchableOpacity, Text,  StyleSheet } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { ScrollView, View, I18nManager } from "react-native";
// import { Platform } from 'react-native';

// I18nManager.forceRTL(true);
// I18nManager.allowRTL(true);
// const expertProfile = {
//   name: "אליהו כהן",
//   description:
//     "אליהו כהן הוא מומחה בעל שם בתחום ההכנה לראיונות עבודה בהייטק, עם התמחות ייחודית בתפקידי תוכנה. עם ניסיון של למעלה מעשור בתעשיית ההייטק, אליהו צבר ידע מעמיק בתהליכי הגיוס של החברות המובילות, ומסייע למועמדים להתבלט ולמקסם את סיכוייהם להצלחה.",
//   services: {
//     "הכנה לראיונות טכניים": [
//       "תרגול שאלות אלגוריתמים ומבני נתונים.",
//       "סימולציות של ראיונות קוד.",
//       "ניתוח ושיפור קוד.",
//       "הכנה לשאלות מערכת (System Design).",
//     ],
//     "בניית פרופיל לינקדאין": [
//       "יצירת פרופיל מושך ורלוונטי.",
//       "אופטימיזציה למילות מפתח.",
//       "נטוורקינג אפקטיבי.",
//     ],
//   },
//   experience: [
//     { year: 2018, position: "מנהל מרפאה לייעוץ אורתופדי עצמאי" },
//     { year: 2012, position: "מנהל המחלקה האורתופדית במרכז רפואי ע\"ש א. וולפסון" },
//     { year: 1997, position: "מנהל היחידה לאורתופדיה ארתרוסקופית" },
//     { year: 1994, position: "סגן מנהל המחלקה האורתופדית" },
//   ],
// };

// const ResumeScreen = () => {
//   return (
//     <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
//  <View style={styles.container}>
//         {/* <Text style={styles.name}>{expertProfile.name}</Text> */}
       

//         <View style={styles.contentContainer}>
       

//           <View style={styles.column}>
//                <Text style={styles.description}>{expertProfile.description}</Text>
//             {/* שירותים - טור 2 */}
//             <Text style={styles.sectionTitle}>שירותים</Text>
//             {Object.entries(expertProfile.services).map(([key, values], index) => (
//               <View key={index}>
//                 <Text style={styles.serviceTitle}>{key}</Text>
//                 {values.map((service, idx) => (
//                   <View key={idx} style={styles.serviceItem}>
//                     <Text style={styles.bullet}></Text>
//                     <Text style={styles.serviceText}>{service}</Text>
                    
//                   </View>
//                 ))}
//               </View>
//             ))}
//           </View>
//           <View style={styles.column}>
        
//         {/* ניסיון מקצועי - טור 1 */}
     
//         <Text style={styles.sectionTitle}>ניסיון מקצועי</Text>
//         {expertProfile.experience.map((item, index) => (
//           <View key={index} style={styles.experienceItem}>
//             <Text style={styles.bullet}></Text>
//             <Text style={styles.experienceText}>
//            <Text style={styles.experienceText}>
//   {item.year} - {item.position}
// </Text>

//             </Text>
//           </View>
//         ))}
//       </View>
//         </View>
//       </View>

//       <TouchableOpacity style={styles.linkedInButton} >
//       <Ionicons name="logo-linkedin" size={24} color="white" style={styles.icon} />
//       <Text style={styles.linkedInText}>פרופיל לינקדאין</Text>
//     </TouchableOpacity>
//     </ScrollView>
//   );
// };


// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         margin:10,
//         padding: 20,
//         writingDirection: I18nManager.isRTL ? "rtl" : "ltr",
//       },

//       contentContainer: {
//         flexDirection: Platform.OS === 'android' ? "column" : "row", // אם זה אנדרואיד – תציג כטור אחד
//         justifyContent: "space-between",
//         alignItems: "stretch",
//       },
//       column: {
//   flex: 1,
//   paddingHorizontal: 10,
//   marginVertical: 10,
// },

//       // column: {
//       //   flex: 1,
//       //   paddingHorizontal: 10,
//       //   padding:50,
//       //   margin:20,
//       //   flexGrow: 1, // אפשרות להוסיף
//       // },
//       text: {
//         textAlign: "right",
//         writingDirection: "rtl",
//       },
//       // bullet: {
//       //   width: 8,
//       //   height: 8,
//       //   borderRadius: 4,
//       //   backgroundColor: "blue",
//       //   marginLeft: 8,
//       //   fontSize: 16,
//       //   marginRight: 5,
//       //   color: "blue",
//       // },
//       bullet: {
//   width: 6,
//   height: 6,
//   borderRadius: 3,
//   backgroundColor: "blue",
//   marginTop: 7,
//   marginLeft: 6,
// },

//       name: {
//         fontSize: 24,
//         fontWeight: "bold",
//         textAlign: "center",
//       },
//  description: {
//   fontSize: 16,
//   textAlign: "right", // ✅ מיושר לימין
//   marginBottom: 20,
//   lineHeight: 22,
// },
//       sectionTitle: {
//         fontSize: 20,
//         fontWeight: "bold",
//         marginTop: 20,
//         textAlign: "right",
//       },
//       // experienceItem: {
//       //   flexDirection: "row-reverse",
//       //   alignItems: "center",
//       //   marginVertical: 5,
//       //    margin:15,
//       //   padding:15,
//       // },
//       // experienceText: {
//       //   fontSize: 16,
//       // },
//       serviceText: {
//   fontSize: 16,
//   lineHeight: 22,
//   flexShrink: 1,
// },

//       serviceTitle: {
//         fontSize: 18,
//         fontWeight: "bold",
//         marginTop: 15,
//         textAlign: "right",
//       },
//       // serviceItem: {
//       //   flexDirection: "row-reverse",
//       //   alignItems: "center",
//       //   marginVertical: 3,
//       //   textAlign: "right",
//       //   margin:10,
//       //   padding:10,
//       // },
//       serviceItem: {
//   flexDirection: "row-reverse",
//   alignItems: "flex-start",
//   marginBottom: 6,
// },

 
//       bold: {
//         fontWeight: "bold",
//       },
//       experienceItem: {
//   flexDirection: "row-reverse",
//   alignItems: "flex-start",
//   marginVertical: 5,
//   paddingHorizontal: 10,
// },


// experienceText: {
//   fontSize: 16,
//   textAlign: "right",
// },


//       linkedInButton: {
//         backgroundColor: '#0077B5', // הצבע הכחול של לינקדאין
//         paddingVertical: 10,
//         paddingHorizontal: 15,
//         borderRadius: 5,
//         flexDirection: 'row',
//         alignItems: 'center',
//         width:200,
//         margin:20,
//       },
//       linkedInText: {
//         color: 'white',
//         marginLeft: 10,
//         fontSize: 16,
//       },
//       icon: {
//         marginRight: 5,
//       },
//   });
  
  

// export default ResumeScreen;
import React, { useState, useEffect } from "react";
import { TouchableOpacity, Text, StyleSheet, ScrollView, View, I18nManager, Platform, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Force LTR for English description and overall layout
// (לא קשור לשגיאה הספציפית, אבל חשוב עבור RTL/LTR)
I18nManager.forceRTL(false);
I18nManager.allowRTL(false);

// --- נתונים מדומים (MOCK DATA) ---
// אלו הנתונים שידמו את מה שהיית מקבל מה-backend
const mockExpertData = {
  expertId: '65c7a02b1f8f3a7c8e7b6c5d', // ID דמה למומחה
  expertDetails: {
    _id: '65c7a02b1f8f3a7c8e7b6c5d',
    firstName: 'דניאל',
    lastName: 'כהן',
    email: 'daniel.cohen@example.com',
    yearsOfExperience: 10,
    professionalFields: [
      '65c7a02b1f8f3a7c8e7b6c5e', // ID של פיתוח תוכנה
      '65c7a02b1f8f3a7c8e7b6c5f', // ID של ראיונות עבודה
    ],
    linkedinUrl: 'https://www.linkedin.com/in/danielcohenexpert',
    // ... יכולים להיות כאן שדות נוספים מה-backend כמו bio, profilePicture וכו'.
  },
  categories: [
    {
      _id: '65c7a02b1f8f3a7c8e7b6c5e',
      name: 'פיתוח תוכנה',
      description: 'מומחיות בפיתוח תוכנה וארכיטקטורה.',
    },
    {
      _id: '65c7a02b1f8f3a7c8e7b6c5f',
      name: 'ראיונות עבודה',
      description: 'הכנה לראיונות טכניים וקוד.',
    },
    {
      _id: '65c7a02b1f8f3a7c8e7b6c60',
      name: 'בניית פרופיל לינקדאין',
      description: 'אופטימיזציה של פרופיל לינקדאין.',
    },
  ],
  hardcodedServices: {
    "הכנה לראיונות טכניים": [
      "תרגול שאלות אלגוריתמים ומבני נתונים.",
      "סימולציות ראיונות קוד.",
      "ניתוח ושיפור קוד.",
      "הכנה לשאלות תכנון מערכות.",
    ],
    "בניית פרופיל לינקדאין": [
      "יצירת פרופיל אטרקטיבי ורלוונטי.",
      "אופטימיזציה של מילות מפתח.",
      "נטוורקינג אפקטיבי.",
    ],
  },
  hardcodedExperience: [
    { year: 2020, position: "מהנדס תוכנה בכיר בחברת טק גלובל" },
    { year: 2015, position: "ראש צוות פיתוח בחברת אינובייט" },
    { year: 2010, position: "מפתח תוכנה בחברת סטארטאפ X" },
  ],
};
// --- סוף נתונים מדומים ---


const DUMMY_EXPERT_ID = mockExpertData.expertId; // משתמשים ב-ID מהנתונים המדומים

const ResumeScreen = ({ expertId = DUMMY_EXPERT_ID }) => {
    const [expertData, setExpertData] = useState(null);
    const [categoriesMap, setCategoriesMap] = useState({}); // To store ID -> Name mapping for categories
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Hardcoded data for services and experience (moved to mockExpertData for clarity)
    const hardcodedServices = mockExpertData.hardcodedServices;
    const hardcodedExperience = mockExpertData.hardcodedExperience;

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                // 1. הדמיית שליפת כל הקטגוריות
                // במקום: const categoriesResponse = await fetch('http://YOUR_BACKEND_IP_OR_DOMAIN:PORT/api/categories');
                const categoriesData = mockExpertData.categories; // משתמשים בנתונים המדומים

                const newCategoriesMap = categoriesData.reduce((acc, category) => {
                    acc[category._id] = category.name;
                    return acc;
                }, {});
                setCategoriesMap(newCategoriesMap);

                // 2. הדמיית שליפת פרטי מומחה ספציפי
                // במקום: const expertResponse = await fetch(`http://YOUR_BACKEND_IP_OR_DOMAIN:PORT/api/experts/${expertId}`);
                // נניח לצורך הדגמה שה-expertId תמיד יתאים ל-ID במערך mockExpertData.expertDetails
                const expertFetchedData = mockExpertData.expertDetails; // משתמשים בנתונים המדומים

                // 3. המרת מזהי professionalFields לשמות באמצעות categoriesMap
                const professionalFieldNames = expertFetchedData.professionalFields
                    .map(fieldId => newCategoriesMap[fieldId])
                    .filter(name => name); // סינון שמות לא מוגדרים אם ID לא נמצא

                // 4. יצירת התיאור באנגלית
                const generatedDescription =
                    `${expertFetchedData.firstName} ${expertFetchedData.lastName} is an expert with over ${expertFetchedData.yearsOfExperience} years of experience. ` +
                    `They specialize in: ${professionalFieldNames.join(', ')}.`;

                setExpertData({ ...expertFetchedData, generatedDescription });
            } catch (err) {
                console.error("Failed to fetch data:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, [expertId]); // Re-run effect if expertId changes

    if (loading) {
        return (
            <View style={styles.container}>
                <Text style={styles.text}>Loading expert profile...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <Text style={styles.text}>Error: {error}</Text>
            </View>
        );
    }

    if (!expertData) {
        return (
            <View style={styles.container}>
                <Text style={styles.text}>Expert not found.</Text>
            </View>
        );
    }

    const handleLinkedInPress = () => {
        if (expertData.linkedinUrl) {
            Linking.openURL(expertData.linkedinUrl).catch(err => console.error("Failed to open LinkedIn URL:", err));
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.name}>{expertData.firstName} {expertData.lastName}</Text>
            <Text style={styles.description}>{expertData.generatedDescription}</Text>

            {hardcodedServices && Object.keys(hardcodedServices).length > 0 && (
                <View style={styles.column}>
                    <Text style={styles.sectionTitle}>Services</Text>
                    {Object.entries(hardcodedServices).map(([key, values], index) => (
                        <View key={index}>
                            <Text style={styles.serviceTitle}>{key}</Text>
                            {values.map((service, idx) => (
                                <View key={idx} style={styles.serviceItem}>
                                    <View style={styles.bullet} />
                                    <Text style={styles.serviceText}>{service}</Text>
                                </View>
                            ))}
                        </View>
                    ))}
                </View>
            )}

            {hardcodedExperience && hardcodedExperience.length > 0 && (
                <View style={styles.column}>
                    <Text style={styles.sectionTitle}>Professional Experience</Text>
                    {hardcodedExperience.map((item, index) => (
                        <View key={index} style={styles.experienceItem}>
                            <View style={styles.bullet} />
                            <Text style={styles.experienceText}>
                                <Text style={styles.bold}>{item.year}</Text> - {item.position}
                            </Text>
                        </View>
                    ))}
                </View>
            )}

            {expertData.linkedinUrl && (
                <TouchableOpacity style={styles.linkedInButton} onPress={handleLinkedInPress}>
                    <Ionicons name="logo-linkedin" size={24} color="white" style={styles.icon} />
                    <Text style={styles.linkedInText}>LinkedIn Profile</Text>
                </TouchableOpacity>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        margin: 10,
        padding: 20,
        writingDirection: "ltr",
        alignItems: 'center',
    },
    contentContainer: {
        flexDirection: Platform.OS === 'android' ? "column" : "row",
        justifyContent: "space-between",
        alignItems: "stretch",
    },
    column: {
        flex: 1,
        paddingHorizontal: 10,
        marginVertical: 10,
        width: '100%',
    },
    text: {
        textAlign: "left",
        writingDirection: "ltr",
    },
    bullet: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: "blue",
        marginTop: 7,
        marginRight: 6,
    },
    name: {
        fontSize: 24,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 10,
    },
    description: {
        fontSize: 16,
        textAlign: "left",
        marginBottom: 20,
        lineHeight: 22,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginTop: 20,
        textAlign: "left",
    },
    serviceText: {
        fontSize: 16,
        lineHeight: 22,
        flexShrink: 1,
        textAlign: "left",
    },
    serviceTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginTop: 15,
        textAlign: "left",
    },
    serviceItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 6,
    },
    bold: {
        fontWeight: "bold",
    },
    experienceItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginVertical: 5,
        paddingHorizontal: 10,
    },
    experienceText: {
        fontSize: 16,
        textAlign: "left",
    },
    linkedInButton: {
        backgroundColor: '#0077B5',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 5,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: 200,
        marginTop: 20,
    },
    linkedInText: {
        color: 'white',
        marginLeft: 10,
        fontSize: 16,
    },
    icon: {
        marginRight: 5,
    },
});

export default ResumeScreen;