// // // import React, { useState, useEffect } from 'react';
// // // import { View, StyleSheet } from 'react-native';
// // // import { GoogleSigninButton, GoogleSignin } from '@react-native-google-signin/google-signin';


// // // GoogleSignin.configure({
// // //     webClientId: '<FROM DEVELOPER CONSOLE>', // client ID of type WEB for your server. Required to get the `idToken` on the user object, and for offline access.
// // //     scopes: ['https://www.googleapis.com/auth/drive.readonly'], // what API you want to access on behalf of the user, default is email and profile
// // //     forceCodeForRefreshToken: false, // [Android] related to `serverAuthCode`, read the docs link below *.
// // //     iosClientId: '<FROM DEVELOPER CONSOLE>', // [iOS] if you want to specify the client ID of type iOS (otherwise, it is taken from GoogleService-Info.plist)

// // // });


// // // const AuthScreen = () => {

// // //     // Somewhere in your code
// // //     const signIn = async () => {
// // //         try {
// // //             await GoogleSignin.hasPlayServices();
// // //             const response = await GoogleSignin.signIn();
// // //             if (isSuccessResponse(response)) {
// // //                 console.log({ userInfo: response.data })
// // //             } else {
// // //                 // sign in was cancelled by user
// // //             }
// // //         } catch (error) {
// // //             if (isErrorWithCode(error)) {
// // //                 switch (error.code) {
// // //                     case statusCodes.IN_PROGRESS:
// // //                         // operation (eg. sign in) already in progress
// // //                         break;
// // //                     case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
// // //                         // Android only, play services not available or outdated
// // //                         break;
// // //                     default:
// // //                     // some other error happened
// // //                 }
// // //             } else {
// // //                 // an error that's not related to google sign in occurred
// // //             }
// // //         }
// // //     };

// // //     return (
// // //         <View style={styles.container}>


// // //             <GoogleSigninButton
// // //                 size={GoogleSigninButton.Size.Wide}
// // //                 color={GoogleSigninButton.Color.Dark}
// // //                 onPress={() => {
// // //                     // initiate sign in
// // //                 }}
// // //                 disabled={false}
// // //             />

// // //         </View>
// // //     );
// // // };

// // // const styles = StyleSheet.create({
// // //     container: {
// // //         flex: 1,
// // //     }
// // // });

// // // export default AuthScreen;
// // import React, { useState } from 'react';
// // import { View, StyleSheet, Text, Button, TextInput, Alert } from 'react-native';
// // // import { GoogleLogin } from 'react-google-login';

// // const AuthScreen: React.FC = () => {
// //     const [email, setEmail] = useState<string>('');
// //     const [password, setPassword] = useState<string>('');

// //     const handleGoogleSignIn = (response: any) => {
// //         if (response.tokenId) {
// //             console.log('Google User Info:', response.profileObj);
// //             Alert.alert('התחברות מוצלחת עם Google!');
// //         } else {
// //             Alert.alert('שגיאה בהתחברות עם Google');
// //         }
// //     };

// //     const handleEmailSignIn = () => {
// //         if (email && password) {
// //             Alert.alert('התחברת בהצלחה עם מייל וסיסמה!');
// //         } else {
// //             Alert.alert('אנא מלאי את כל השדות');
// //         }
// //     };

// //     return (
// //         <View style={styles.container}>
// //             <Text style={styles.title}>התחברות / הרשמה</Text>

// //             <TextInput
// //                 style={styles.input}
// //                 placeholder="אימייל"
// //                 value={email}
// //                 onChangeText={setEmail}
// //             />

// //             <TextInput
// //                 style={styles.input}
// //                 placeholder="סיסמה"
// //                 secureTextEntry
// //                 value={password}
// //                 onChangeText={setPassword}
// //             />

// //             <Button title="התחברי" onPress={handleEmailSignIn} />

// //             <View style={{ marginVertical: 20 }}>
// //                 <GoogleLogin
// //                     clientId="<YOUR_GOOGLE_WEB_CLIENT_ID>"
// //                     buttonText="התחבר עם Google"
// //                     onSuccess={handleGoogleSignIn}
// //                     onFailure={handleGoogleSignIn}
// //                     cookiePolicy={'single_host_origin'}
// //                 />
// //             </View>

// //             <View style={{ marginVertical: 20 }}>
// //                 <Button title="התחברי עם LinkedIn" onPress={() => Alert.alert('בקרוב :)')} />
// //             </View>
// //         </View>
// //     );
// // };

// // const styles = StyleSheet.create({
// //     container: {
// //         flex: 1,
// //         justifyContent: 'center',
// //         paddingHorizontal: 20,
// //     },
// //     title: {
// //         fontSize: 24,
// //         marginBottom: 20,
// //         textAlign: 'center',
// //     },
// //     input: {
// //         height: 40,
// //         borderColor: 'gray',
// //         borderWidth: 1,
// //         marginBottom: 12,
// //         paddingHorizontal: 10,
// //     },
// // });

// // export default AuthScreen;
// import  { useState, useEffect } from 'react';
// import { Button, View, Text, TextInput, StyleSheet, Pressable, Alert, ScrollView } from 'react-native';
// import { GoogleSignin } from '@react-native-google-signin/google-signin';
// import auth from '@react-native-firebase/auth';

// // Sample functions for handling Google and LinkedIn login
// const handleGoogleSignIn = async () => {
//     console.log('Signing in with Google...');
//     try {
//         // Check if Google Play services are available on the device
//         await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

//         // Sign in the user with Google
//         const signInResult = await GoogleSignin.signIn();
//         const idToken = signInResult.idToken; // Get the idToken
        
//         if (!idToken) {
//             throw new Error('No ID token found');
//         }

//         // Create a Google credential with the token
//         const googleCredential = auth.GoogleAuthProvider.credential(idToken);

//         // Sign-in the user with Firebase using the credential
//         await auth().signInWithCredential(googleCredential);
//         Alert.alert('התחברת בהצלחה עם גוגל');
//     } catch (error) {
//         console.error('Google Sign-In error: ', error);
//         Alert.alert('הייתה בעיה בהתחברות עם גוגל');
//     }
// };

// const handleLinkedInSignIn = () => {
//     console.log('Signing in with LinkedIn...');
//     Alert.alert('התחברות עם לינקדין');
// };

// const AuthScreen = () => {
//     const [email, setEmail] = useState<string>('');
//     const [password, setPassword] = useState<string>('');

//     const handleEmailSignIn = () => {
//         if (email && password) {
//             Alert.alert('התחברת בהצלחה עם מייל וסיסמה!');
//         } else {
//             Alert.alert('אנא מלאי את כל השדות');
//         }
//     };

//     useEffect(() => {
//         // Configure Google Sign-In for the app
//         GoogleSignin.configure({
//             webClientId: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',  // Replace with your actual webClientId
//         });
//     }, []);

//     return (
//         <ScrollView contentContainerStyle={styles.container}>
//             <Text style={styles.title}>התחברות / הרשמה</Text>

//             <TextInput
//                 style={styles.input}
//                 placeholder="אימייל"
//                 value={email}
//                 onChangeText={setEmail}
//             />

//             <TextInput
//                 style={styles.input}
//                 placeholder="סיסמה"
//                 secureTextEntry
//                 value={password}
//                 onChangeText={setPassword}
//             />

//             <TextInput
//                 style={styles.input}
//                 placeholder="אימות סיסמה"
//                 secureTextEntry
//                 value={password}
//                 onChangeText={setPassword}
//             />

//             <Pressable style={styles.button} onPress={handleEmailSignIn}>
//                 <Text style={styles.buttonText}>התחברי עם מייל וסיסמה</Text>
//             </Pressable>

//             <Pressable style={styles.button} onPress={handleGoogleSignIn}>
//                 <Text style={styles.buttonText}>התחבר עם גוגל</Text>
//             </Pressable>

//             <Pressable style={styles.button} onPress={handleLinkedInSignIn}>
//                 <Text style={styles.buttonText}>התחבר עם לינקדין</Text>
//             </Pressable>
//         </ScrollView>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flexGrow: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//         paddingHorizontal: 20,
//         paddingBottom: 20,
//         writingDirection: 'rtl',
//     },
//     title: {
//         fontSize: 24,
//         marginBottom: 20,
//         textAlign: 'center',
//     },
//     input: {
//         textAlign: 'right',
//         height: 40,
//         borderColor: 'gray',
//         borderWidth: 1,
//         marginBottom: 12,
//         paddingHorizontal: 10,
//         width: '40%',
//     },
//     button: {
//         backgroundColor: '#4CAF50',
//         padding: 10,
//         marginVertical: 10,
//         borderRadius: 5,
//         width: '40%',
//     },
//     buttonText: {
//         color: 'white',
//         textAlign: 'center',
//         fontSize: 16,
//     },
// });

// export default AuthScreen;
