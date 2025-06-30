// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   ActivityIndicator,
//   Alert,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import {
//   GoogleSignin,
//   statusCodes,
//   GoogleSigninButton,
// } from '@react-native-google-signin/google-signin';

// interface AuthScreenProps {
//   onAuthSuccess?: (token: string, method: 'email' | 'google') => void;
// }

// const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
//   const [isLoginMode, setIsLoginMode] = useState(true);
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [errorMessage, setErrorMessage] = useState<string | null>(null);

//   useEffect(() => {
//     GoogleSignin.configure({
//       webClientId: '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', // ודאי שזה Client ID מסוג Web
//       offlineAccess: true,
//     });
//   }, []);

//   const handleEmailAuth = async () => {
//     setErrorMessage(null);
//     setIsLoading(true);
//     try {
//       if (!email || !password || (!isLoginMode && password !== confirmPassword)) {
//         setErrorMessage('אנא ודא שכל השדות מולאו נכון.');
//         return;
//       }
//       await new Promise((r) => setTimeout(r, 1000));
//       Alert.alert('הצלחה!', isLoginMode ? 'התחברת בהצלחה!' : 'נרשמת בהצלחה!');
//       onAuthSuccess?.('dummy-token-1234', 'email');
//     } catch (err: any) {
//       setErrorMessage(err.message || 'שגיאה לא צפויה');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleGoogleSignIn = async () => {
//     setErrorMessage(null);
//     setIsLoading(true);
//     try {
//       await GoogleSignin.hasPlayServices();
//       const userInfo = await GoogleSignin.signIn();
//       const { idToken } = await GoogleSignin.getTokens();

//       if (idToken) {
//         Alert.alert('ברוך הבא',  '');
//         onAuthSuccess?.(idToken, 'google');
//       }

//       else {
//         setErrorMessage('לא התקבל טוקן מגוגל');
//       }
//     } catch (error: any) {
//       console.log('שגיאת גוגל:', error);
//       switch (error.code) {
//         case statusCodes.SIGN_IN_CANCELLED:
//           setErrorMessage('התחברות בוטלה.');
//           break;
//         case statusCodes.IN_PROGRESS:
//           setErrorMessage('התחברות כבר מתבצעת.');
//           break;
//         case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
//           setErrorMessage('שירותי גוגל פליי לא זמינים.');
//           break;
//         default:
//           setErrorMessage(error.message || 'שגיאה לא צפויה');
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <KeyboardAvoidingView
//         style={styles.container}
//         behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//       >
//         <ScrollView contentContainerStyle={styles.scrollContent}>
//           <Text style={styles.title}>{isLoginMode ? 'התחברות' : 'הרשמה'}</Text>

//           {errorMessage && <Text style={styles.errorMessage}>{errorMessage}</Text>}

//           <TextInput
//             style={styles.input}
//             placeholder="email"
//             keyboardType="email-address"
//             value={email}
//             onChangeText={setEmail}
//           />
//           <TextInput
//             style={styles.input}
//             placeholder="password"
//             secureTextEntry
//             value={password}
//             onChangeText={setPassword}
//           />
//           {!isLoginMode && (
//             <TextInput
//               style={styles.input}
//               placeholder="confirm password"
//               secureTextEntry
//               value={confirmPassword}
//               onChangeText={setConfirmPassword}
//             />
//           )}

//           <TouchableOpacity style={styles.button} onPress={handleEmailAuth} disabled={isLoading}>
//             {isLoading ? (
//               <ActivityIndicator color="#fff" />
//             ) : (
//               <Text style={styles.buttonText}>
//                 {isLoginMode ? 'התחבר עם מייל' : 'הירשם'}
//               </Text>
//             )}
//           </TouchableOpacity>

//           <Text style={styles.orSeparator}>או</Text>

//           <GoogleSigninButton
//             style={styles.googleButton}
//             size={GoogleSigninButton.Size.Wide}
//             color={GoogleSigninButton.Color.Dark}
//             onPress={handleGoogleSignIn}
//             disabled={isLoading}
//           />

//           <TouchableOpacity
//             style={styles.switchButton}
//             onPress={() => {
//               setIsLoginMode((prev) => !prev);
//               setErrorMessage(null);
//               setEmail('');
//               setPassword('');
//               setConfirmPassword('');
//             }}
//           >
//             <Text style={styles.switchButtonText}>
//               {isLoginMode ? 'אין לך חשבון? הירשם' : 'כבר רשום? התחבר'}
//             </Text>
//           </TouchableOpacity>
//         </ScrollView>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   safeArea: { flex: 1, backgroundColor: '#fff' },
//   container: { flex: 1, padding: 20 },
//   scrollContent: { flexGrow: 1, justifyContent: 'center' },
//   title: { fontSize: 24, textAlign: 'center', marginBottom: 20 },
//   input: {
//     height: 50,
//     borderWidth: 1,
//     borderColor: '#ccc',
//     marginBottom: 10,
//     paddingHorizontal: 10,
//     borderRadius: 8,
//   },
//   button: {
//     backgroundColor: '#4CAF50',
//     padding: 15,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   buttonText: { color: '#fff', fontSize: 16 },
//   orSeparator: { textAlign: 'center', marginVertical: 15 },
//   googleButton: { width: '100%', height: 48 },
//   errorMessage: { color: 'red', textAlign: 'center', marginBottom: 10 },
//   switchButton: { marginTop: 20 },
//   switchButtonText: { textAlign: 'center', color: '#007BFF' },
// });

// export default AuthScreen;






// // // src/AuthScreen.tsx
// // import React, { useState, useEffect } from 'react';
// // import {
// //   View,
// //   Text,
// //   TextInput,
// //   TouchableOpacity,
// //   StyleSheet,
// //   ActivityIndicator,
// //   Alert,
// //   KeyboardAvoidingView,
// //   Platform, // ייבוא Platform
// //   ScrollView,
// //   Image,
// // } from 'react-native';
// // import { SafeAreaView } from 'react-native-safe-area-context';

// // // ייבוא ספריית גוגל - בתנאי שזה לא ווב!
// // // נגדיר אותם כ-any כדי למנוע שגיאות טיפוס אם לא יובאו
// // let GoogleSignin: any;
// // let statusCodes: any;
// // let GoogleSigninButton: any;

// // // נבצע ייבוא קונדיציונלי רק עבור פלטפורמות נייטיב
// // if (Platform.OS === 'ios' || Platform.OS === 'android') {
// //   try {
// //     const GoogleAuth = require('@react-native-google-signin/google-signin');
// //     GoogleSignin = GoogleAuth.GoogleSignin;
// //     statusCodes = GoogleAuth.statusCodes;
// //     GoogleSigninButton = GoogleAuth.GoogleSigninButton;
// //   } catch (e) {
// //     console.warn('Google Sign-In library could not be imported:', e);
// //     // אם הייבוא נכשל (לדוגמה, חבילה לא מותקנת), נגדיר פונקציות דמה
// //     GoogleSignin = {
// //       configure: () => {},
// //       hasPlayServices: async () => false,
// //       signIn: async () => { throw new Error('Google Sign-In not available'); },
// //       signOut: async () => {},
// //       revokeAccess: async () => {},
// //       isSignedIn: async () => false,
// //       getCurrentUser: async () => null,
// //     };
// //     statusCodes = {};
// //     GoogleSigninButton = View; // כדי למנוע קריסה ברינדור
// //   }
// // } else {
// //   // אם הפלטפורמה היא WEB או אחרת שאינה נתמכת, נגדיר את המשתנים כ-null/undefined
// //   // GoogleSignin, statusCodes, GoogleSigninButton יישארו undefined/null
// //   // כפי שהוגדרו מראש אם ה-if לא מתקיים.
// //   // אנו יכולים לוודא שהם מוגדרים בצורה בטוחה כדי למנוע שגיאות runtime
// //   GoogleSignin = null;
// //   statusCodes = null;
// //   GoogleSigninButton = null;
// // }


// // interface AuthScreenProps {
// //   onAuthSuccess?: (token: string, method: 'email' | 'google') => void;
// // }

// // const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
// //   const [isLoginMode, setIsLoginMode] = useState<boolean>(true);
// //   const [email, setEmail] = useState<string>('');
// //   const [password, setPassword] = useState<string>('');
// //   const [confirmPassword, setConfirmPassword] = useState<string>('');
// //   const [isLoading, setIsLoading] = useState<boolean>(false);
// //   const [errorMessage, setErrorMessage] = useState<string | null>(null);

// //   // useEffect להגדרת Google Sign-In - רק אם GoogleSignin אכן יובא
// //   useEffect(() => {
// //     if (GoogleSignin && GoogleSignin.configure) { // וודא ש-GoogleSignin קיים ושהפונקציה configure קיימת
// //       GoogleSignin.configure({
// //         webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com', // **שנה את זה ל-Client ID האמיתי שלך**
// //         offlineAccess: true,
// //         forceCodeForRefreshToken: true,
// //       });
// //     }
// //   }, []);

// //   const handleEmailAuth = async () => {
// //     setErrorMessage(null);
// //     setIsLoading(true);

// //     if (isLoginMode) {
// //       // מצב התחברות (מייל וסיסמה)
// //       if (!email || !password) {
// //         setErrorMessage('אנא מלא את כל השדות.');
// //         setIsLoading(false);
// //         return;
// //       }
// //       try {
// //         console.log('מנסה להתחבר עם מייל וסיסמה:', email, password);
// //         await new Promise((resolve) => setTimeout(resolve, 2000));

// //         if (email === 'test@example.com' && password === 'password123') {
// //           const fakeToken = 'your-email-auth-token-12345';
// //           Alert.alert('התחברות הצליחה!', 'ברוך הבא.');
// //           if (onAuthSuccess) {
// //             onAuthSuccess(fakeToken, 'email');
// //           }
// //         } else {
// //           setErrorMessage('שם משתמש או סיסמה שגויים.');
// //         }
// //       } catch (error: any) {
// //         setErrorMessage(`שגיאה בהתחברות: ${error.message || 'נסה שוב מאוחר יותר.'}`);
// //       } finally {
// //         setIsLoading(false);
// //       }
// //     } else {
// //       // מצב הרשמה (מייל וסיסמה)
// //       if (!email || !password || !confirmPassword) {
// //         setErrorMessage('אנא מלא את כל השדות.');
// //         setIsLoading(false);
// //         return;
// //       }
// //       if (password !== confirmPassword) {
// //         setErrorMessage('הסיסמאות אינן תואמות.');
// //         setIsLoading(false);
// //         return;
// //       }
// //       if (password.length < 6) {
// //         setErrorMessage('הסיסמה חייבת להיות לפחות 6 תווים.');
// //         setIsLoading(false);
// //         return;
// //       }

// //       try {
// //         console.log('מנסה להירשם עם מייל וסיסמה:', email, password);
// //         await new Promise((resolve) => setTimeout(resolve, 2000));

// //         Alert.alert('הרשמה הצליחה!', 'החשבון שלך נוצר בהצלחה.');
// //         setIsLoginMode(true); // מעבר אוטומטי למצב התחברות
// //       } catch (error: any) {
// //         setErrorMessage(`שגיאה בהרשמה: ${error.message || 'נסה שוב מאוחר יותר.'}`);
// //       } finally {
// //         setIsLoading(false);
// //       }
// //     }
// //   };

// //   const handleGoogleSignIn = async () => {
// //     setErrorMessage(null);
// //     setIsLoading(true);

// //     // וודא ש-GoogleSignin זמין (כלומר, אנחנו בפלטפורמה נתמכת והייבוא הצליח)
// //     if (!GoogleSignin || !GoogleSignin.signIn) {
// //       setErrorMessage('התחברות עם גוגל אינה זמינה בפלטפורמה זו.');
// //       setIsLoading(false);
// //       return;
// //     }

// //     try {
// //       await GoogleSignin.hasPlayServices(); // וודא ששירותי גוגל פליי זמינים (לאנדרואיד)
// //       const userInfo = await GoogleSignin.signIn(); // בצע התחברות עם גוגל
// //       console.log('פרטי משתמש גוגל:', userInfo);

// //       const googleAuthToken = userInfo.idToken || userInfo.accessToken; // בדרך כלל משתמשים ב-idToken
// //       if (googleAuthToken) {
// //         Alert.alert('התחברות גוגל הצליחה!', `ברוך הבא, ${userInfo.user.name}.`);
// //         if (onAuthSuccess) {
// //           onAuthSuccess(googleAuthToken, 'google');
// //         }
// //       } else {
// //         setErrorMessage('שגיאה: לא התקבל טוקן מגוגל.');
// //       }
// //     } catch (error: any) {
// //       if (error.code === statusCodes.SIGN_IN_CANCELLED) {
// //         // המשתמש ביטל את תהליך ההתחברות
// //         console.log('התחברות גוגל בוטלה.');
// //         setErrorMessage('התחברות גוגל בוטלה.');
// //       } else if (error.code === statusCodes.IN_PROGRESS) {
// //         // התחברות כבר מתבצעת
// //         console.log('התחברות גוגל כבר בתהליך.');
// //         setErrorMessage('התחברות גוגל כבר מתבצעת.');
// //       } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
// //         // שירותי גוגל פליי לא זמינים (אנדרואיד)
// //         console.log('שירותי גוגל פליי לא זמינים.');
// //         setErrorMessage('שירותי גוגל פליי אינם זמינים במכשיר זה.');
// //       } else {
// //         // שגיאה אחרת
// //         console.error('שגיאת התחברות גוגל:', error);
// //         setErrorMessage(`שגיאה בהתחברות גוגל: ${error.message || 'נסה שוב.'}`);
// //       }
// //     } finally {
// //       setIsLoading(false);
// //     }
// //   };

// //   return (
// //     <SafeAreaView style={styles.safeArea}>
// //       <KeyboardAvoidingView
// //         style={styles.container}
// //         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
// //         keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
// //       >
// //         <ScrollView contentContainerStyle={styles.scrollContent}>
// //           <Text style={styles.title}>
// //             {isLoginMode ? 'התחברות' : 'הרשמה'}
// //           </Text>

// //           {errorMessage && <Text style={styles.errorMessage}>{errorMessage}</Text>}

// //           {/* שדות התחברות/הרשמה רגילים */}
// //           <TextInput
// //             style={styles.input}
// //             placeholder="אימייל"
// //             placeholderTextColor="#888"
// //             keyboardType="email-address"
// //             autoCapitalize="none"
// //             value={email}
// //             onChangeText={setEmail}
// //             editable={!isLoading}
// //           />
// //           <TextInput
// //             style={styles.input}
// //             placeholder="סיסמה"
// //             placeholderTextColor="#888"
// //             secureTextEntry
// //             value={password}
// //             onChangeText={setPassword}
// //             editable={!isLoading}
// //           />

// //           {!isLoginMode && (
// //             <TextInput
// //               style={styles.input}
// //               placeholder="אימות סיסמה"
// //               placeholderTextColor="#888"
// //               secureTextEntry
// //               value={confirmPassword}
// //               onChangeText={setConfirmPassword}
// //               editable={!isLoading}
// //             />
// //           )}

// //           <TouchableOpacity
// //             style={styles.button}
// //             onPress={handleEmailAuth}
// //             disabled={isLoading}
// //           >
// //             {isLoading ? (
// //               <ActivityIndicator color="#fff" />
// //             ) : (
// //               <Text style={styles.buttonText}>
// //                 {isLoginMode ? 'התחבר עם מייל' : 'הירשם עם מייל'}
// //               </Text>
// //             )}
// //           </TouchableOpacity>

// //           <Text style={styles.orSeparator}>או</Text>

// //           {/* הצגת כפתור גוגל או הודעה, בהתאם לפלטפורמה */}
// //           {Platform.OS === 'ios' || Platform.OS === 'android' ? (
// //             // רנדר כפתור גוגל רק באנדרואיד/iOS
// //             GoogleSigninButton && ( // וודא שהרכיב קיים לפני שמנסים לרנדר אותו
// //               <GoogleSigninButton
// //                 style={styles.googleButton}
// //                 size={GoogleSigninButton.Size?.Wide}
// //                 color={GoogleSigninButton.Color?.Auto}
// //                 onPress={handleGoogleSignIn}
// //                 disabled={isLoading}
// //               />
// //             )
// //           ) : (
// //             // רנדר הודעת אי-תמיכה אם בפלטפורמת WEB
// //             <Text style={styles.webInfoText}>
// //               התחברות עם גוגל אינה נתמכת בגרסת ה-WEB של האפליקציה.
// //             </Text>
// //           )}

// //           <TouchableOpacity
// //             style={styles.switchButton}
// //             onPress={() => {
// //               setIsLoginMode((prevMode) => !prevMode);
// //               setErrorMessage(null);
// //               setEmail('');
// //               setPassword('');
// //               setConfirmPassword('');
// //             }}
// //             disabled={isLoading}
// //           >
// //             <Text style={styles.switchButtonText}>
// //               {isLoginMode
// //                 ? 'אין לך חשבון? הירשם כאן'
// //                 : 'יש לך כבר חשבון? התחבר כאן'}
// //             </Text>
// //           </TouchableOpacity>
// //         </ScrollView>
// //       </KeyboardAvoidingView>
// //     </SafeAreaView>
// //   );
// // };

// // const styles = StyleSheet.create({
// //   safeArea: {
// //     flex: 1,
// //     backgroundColor: '#f5f5f5',
// //   },
// //   container: {
// //     flex: 1,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     padding: 20,
// //   },
// //   scrollContent: {
// //     flexGrow: 1,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     width: '100%',
// //   },
// //   title: {
// //     fontSize: 28,
// //     fontWeight: 'bold',
// //     marginBottom: 30,
// //     color: '#333',
// //   },
// //   input: {
// //     width: '100%',
// //     height: 50,
// //     backgroundColor: '#fff',
// //     borderRadius: 8,
// //     paddingHorizontal: 15,
// //     marginBottom: 15,
// //     fontSize: 16,
// //     borderWidth: 1,
// //     borderColor: '#ddd',
// //     textAlign: 'right',
// //   },
// //   button: {
// //     width: '100%',
// //     height: 50,
// //     backgroundColor: '#007bff',
// //     borderRadius: 8,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     marginTop: 10,
// //     marginBottom: 15,
// //   },
// //   buttonText: {
// //     color: '#fff',
// //     fontSize: 18,
// //     fontWeight: 'bold',
// //   },
// //   orSeparator: {
// //     marginVertical: 10,
// //     fontSize: 16,
// //     color: '#888',
// //   },
// //   googleButton: {
// //     width: 192,
// //     height: 48,
// //     marginBottom: 15,
// //   },
// //   switchButton: {
// //     marginTop: 20,
// //     padding: 10,
// //   },
// //   switchButtonText: {
// //     color: '#007bff',
// //     fontSize: 16,
// //   },
// //   errorMessage: {
// //     color: 'red',
// //     marginBottom: 15,
// //     textAlign: 'center',
// //     fontSize: 14,
// //   },
// //   webInfoText: {
// //     marginTop: 10,
// //     fontSize: 14,
// //     color: '#555',
// //     textAlign: 'center',
// //   },
// // });

// // export default AuthScreen;