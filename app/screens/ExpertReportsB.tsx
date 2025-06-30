// import React from 'react';
// import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, I18nManager } from 'react-native';
// import { useNavigation, NavigationProp } from '@react-navigation/native';
// import { router } from 'expo-router';

// // --- התחלה: הגדרת טיפוסים למסכי הניווט ---
// // מומלץ להעביר את זה לקובץ נפרד (לדוגמה: src/types/navigation.ts)
// // ולייבא אותו מכל מקום שצריך
// export type RootStackParamList = {
//   Home: undefined;
//   'Expert Dashboard': undefined;
//   ExpertManagement: undefined;
//   ExpertAvailabilityCalendar: undefined;
//   CategorySelectionScreen: undefined;
//   'Simulations History': undefined;
//   LoginForm: undefined;
//   ChatScreen: undefined;
//   ReminderScreen: { simulationId: string; token: string; };
//   ExpertRating: { token: string; userID: string; expertID: string; };
//   ReportIssueScreen: undefined;
//   SalaryCard: undefined;
//   PDFViewer: undefined; // <-- התיקון כאן: הטיפוס הוא undefined כי הוא לא מקבל פרמטרים בניווט
//   // הוסף כאן כל מסך אחר שיש לך ב-Drawer.Navigator עם הטיפוסים המתאימים לפרמטרים שלו
// };
// // --- סיום: הגדרת טיפוסים למסכי הניווט ---


// const SalaryCard: React.FC = () => {
//   // שימוש ב-useNavigation עם הטיפוסים שהגדרנו
//   const navigation = useNavigation<NavigationProp<RootStackParamList>>();

//   const navigateToPdfViewer = () => {
//     // ניווט למסך ה-PDFViewer.
//     // מכיוון שהגדרנו את PDFViewer כ-undefined ב-RootStackParamList,
//     // TypeScript יאשר את זה ויידע שאין פרמטרים לשלוח.
//     navigation.navigate('PDFViewer');
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <View style={styles.container}>
//         <View style={styles.card}>
//           {/* Header Section */}
//           <View style={styles.headerSection}>
//             <View style={styles.titleDateContainer}>
//               <Text style={styles.title}>ריכוז נתוני השכר</Text>
//             </View>
//           </View>

//           <View style={styles.separator} />

//           {/* Body Section */}
//           <View style={styles.bodySection}>
//             <View style={styles.contentWrapper}>
//               <View style={styles.dateAndShowButtonContainer}>
//                 <Text style={styles.dateText}>04/2025</Text>
//                 <TouchableOpacity style={styles.showButton} onPress={navigateToPdfViewer}>
//                   <Text style={styles.showButtonText}>הצג</Text>
//                 </TouchableOpacity>
//               </View>
//               <TouchableOpacity
//                 style={[styles.actionButton, styles.payslipButton]}
//                 onPress={navigateToPdfViewer}
//               >
//                 <Text style={[styles.actionButtonText, styles.payslipButtonText]}>למעבר לתלושי שכר</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.actionButton, styles.form101Button]}
//               // onPress={() => Alert.alert('עודכן', 'טופס 101 עודכן')}
//               >
//                 <Text style={[styles.actionButtonText, styles.form101ButtonText]}>לעדכן טופס 101</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </View>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#f0f4f8',
//     justifyContent: 'center',
//     alignItems: 'center',
//     writingDirection: 'rtl',
//   },
//   container: {
//     padding: 20,
//     width: '90%',
//     maxWidth: 500,
//   },
//   card: {
//     backgroundColor: '#ffffff',
//     borderRadius: 8,
//     padding: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//     minHeight: 300,
//     justifyContent: 'space-between',
//   },
//   headerSection: {
//     flexDirection: 'row-reverse',
//     justifyContent: 'flex-end',
//     alignItems: 'flex-start',
//   },
//   titleDateContainer: {
//     alignItems: 'flex-end',
//   },
//   title: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#333333',
//     textAlign: 'right',
//   },
//   separator: {
//     height: 1,
//     backgroundColor: '#e0e0e0',
//     marginVertical: 15,
//   },
//   bodySection: {
//     flexDirection: 'row-reverse',
//     justifyContent: 'flex-end',
//     alignItems: 'flex-start',
//   },
//   contentWrapper: {
//     alignItems: 'flex-end',
//     width: '100%',
//     flex: 1,
//     justifyContent: 'space-between',
//   },
//   dateAndShowButtonContainer: {
//     flexDirection: 'row-reverse',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     width: '100%',
//     marginBottom: 20,
//   },
//   dateText: {
//     fontSize: 14,
//     color: '#666666',
//     textAlign: 'right',
//   },
//   showButton: {
//     backgroundColor: '#e9ecef',
//     paddingVertical: 6,
//     paddingHorizontal: 20,
//     borderRadius: 15,
//   },
//   showButtonText: {
//     fontSize: 14,
//     color: '#495057',
//     fontWeight: '500',
//   },
//   actionButton: {
//     paddingVertical: 10,
//     paddingHorizontal: 15,
//     borderRadius: 20,
//     marginBottom: 15,
//     minWidth: 180,
//     alignItems: 'center',
//     alignSelf: 'flex-end',
//   },
//   actionButtonText: {
//     fontSize: 14,
//     fontWeight: '500',
//     textAlign: 'center',
//   },
//   payslipButton: {
//     backgroundColor: '#ffffff',
//     borderColor: '#ff9800',
//     borderWidth: 1.5,
//   },
//   payslipButtonText: {
//     color: '#ff9800',
//   },
//   form101Button: {
//     backgroundColor: '#007bff',
//     borderColor: '#007bff',
//     borderWidth: 1.5,
//   },
//   form101ButtonText: {
//     color: '#ffffff',
//   },
// });

// export default SalaryCard;