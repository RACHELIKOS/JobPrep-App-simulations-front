import React, { useState, useEffect } from 'react';
import { TextInput, Button, Text } from 'react-native-paper';
import axios from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Alert, View, TouchableOpacity, Dimensions } from 'react-native';
import { requestPasswordReset, resetPasswordByToken } from '../../api/redux/services/entityService';
import { Ionicons } from '@expo/vector-icons';

// קבועים לעיצוב
const PRIMARY_ORANGE_COLOR = '#f44336'; // גוון הכתום החדש
const LIGHT_ORANGE_BG = '#ffebee'; // רקע בהיר שמתאים לכתום החדש (גוון אדמדם יותר)
const GRAY_TEXT = '#616161'; // גוון אפור כהה לטקסט כללי
const BORDER_COLOR = '#bdbdbd'; // צבע גבולות עדין יותר

const { width } = Dimensions.get('window'); // קבלת רוחב המסך

const ResetPasswordScreen = () => {
  const { token } = useLocalSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(token ? 2 : 1);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (token) {
      setStep(2);
    }
  }, [token]);

  const sendResetEmail = async () => {
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    setLoading(true);
    try {
      await requestPasswordReset(email);
      Alert.alert('Sent', 'A reset link has been sent to your email');
      // אופציונלי: לעבור לשלב 2 או להציג הודעה קבועה במקום Alert
      // setStep(2); 
    } catch (err: any) {
      const serverMsg = axios.isAxiosError(err) && err.response?.data?.message
        ? err.response.data.message
        : err.message || 'Failed to send reset link';
      setError(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    setError('');
    if (password.length < 8 || !/\d/.test(password) || !/[A-Za-z]/.test(password)) {
      setError('Password must be at least 8 characters and contain letters and numbers.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await resetPasswordByToken(password, token as string);
      Alert.alert('Success', 'Password has been reset successfully');
      router.replace('/screens/AuthComponent'); // ודא שזה הנתיב הנכון, אחרת עדכן לנתיב התחברות שלך
    } catch (err: any) {
      const serverMsg = axios.isAxiosError(err) && err.response?.data?.message
        ? err.response.data.message
        : err.message || 'Password reset failed.';
      setError(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Reset Password</Text>
      <View style={styles.stepIndicator}>
        <View style={styles.stepContainer}>
          <View style={[styles.circle, step >= 1 && styles.circleActive]}>
            <Text style={[styles.stepText, step >= 1 && styles.stepTextActive]}>1</Text>
          </View>
          <Text style={[styles.stepLabel, step >= 1 && styles.stepLabelActive]}>Email Verification</Text>
        </View>
        <View style={styles.line} />
        <View style={styles.stepContainer}>
          <View style={[styles.circle, step === 2 && styles.circleActive]}>
            <Text style={[styles.stepText, step === 2 && styles.stepTextActive]}>2</Text>
          </View>
          <Text style={[styles.stepLabel, step === 2 && styles.stepLabelActive]}>Set New Password</Text>
        </View>
      </View>

      {!!error && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      {step === 1 ? (
        <>
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            mode="outlined"
            theme={{ colors: { primary: PRIMARY_ORANGE_COLOR } }} // תיקון: הוסר underlineColor
          />
          <Button mode="contained" onPress={sendResetEmail} loading={loading} buttonColor={PRIMARY_ORANGE_COLOR} style={styles.button}>
            Send Reset Link
          </Button>
        </>
      ) : (
        <>
          <View style={styles.passwordInputContainer}>
            <TextInput
              label="New Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              style={[styles.input, { flex: 1 }]}
              autoCapitalize="none"
              mode="outlined"
              theme={{ colors: { primary: PRIMARY_ORANGE_COLOR } }} // תיקון: הוסר underlineColor
            />
            <TouchableOpacity onPress={() => setShowPassword((v) => !v)} style={styles.eyeIcon}>
              <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={22} color={PRIMARY_ORANGE_COLOR} />
            </TouchableOpacity>
          </View>

          <View style={styles.passwordInputContainer}>
            <TextInput
              label="Confirm Password"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry={!showConfirm}
              style={[styles.input, { flex: 1 }]}
              autoCapitalize="none"
              mode="outlined"
              theme={{ colors: { primary: PRIMARY_ORANGE_COLOR } }} // תיקון: הוסר underlineColor
            />
            <TouchableOpacity onPress={() => setShowConfirm((v) => !v)} style={styles.eyeIcon}>
              <Ionicons name={showConfirm ? 'eye-off' : 'eye'} size={22} color={PRIMARY_ORANGE_COLOR} />
            </TouchableOpacity>
          </View>

          <Button mode="contained" onPress={resetPassword} loading={loading} buttonColor={PRIMARY_ORANGE_COLOR} style={styles.button}>
            Reset Password
          </Button>
        </>
      )}
    </ScrollView>
  );
};

export default ResetPasswordScreen;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'flex-start',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    marginBottom: 30,
    alignSelf: 'center',
    color: PRIMARY_ORANGE_COLOR,
    fontWeight: 'bold',
  },
  errorText: {
    color: PRIMARY_ORANGE_COLOR,
    backgroundColor: LIGHT_ORANGE_BG,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: '600',
    width: '100%',
    // הוספת צל קטן כדי להבליט מעט את תיבת השגיאה
    shadowColor: PRIMARY_ORANGE_COLOR,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3, // לאנדרואיד
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    width: '100%',
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    // הותאם מעט את המיקום אנכית כדי להתאים יותר טוב
    top: 25, // הערך המדויק עשוי לדרוש כיוונון קל בהתאם לגודל ה-TextInput
    zIndex: 1,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  stepContainer: {
    alignItems: 'center',
    width: 100,
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: BORDER_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  circleActive: {
    borderColor: PRIMARY_ORANGE_COLOR,
    backgroundColor: PRIMARY_ORANGE_COLOR,
  },
  stepText: {
    color: '#999',
    fontWeight: 'bold',
    fontSize: 16,
  },
  stepTextActive: {
    color: '#fff',
  },
  stepLabel: {
    marginTop: 8,
    fontSize: 13,
    color: GRAY_TEXT,
    textAlign: 'center',
  },
  stepLabelActive: {
    color: PRIMARY_ORANGE_COLOR,
    fontWeight: '700',
  },
  line: {
    width: width / 5,
    height: 2,
    backgroundColor: BORDER_COLOR,
    marginHorizontal: 8,
    marginTop: 18, // כדי למרכז אנכית עם העיגולים
  },
  button: {
    width: '100%',
    paddingVertical: 4,
    marginTop: 8,
    // הוספת צל לכפתורים
    shadowColor: PRIMARY_ORANGE_COLOR,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5, // לאנדרואיד
  }
});







// import React, { useState, useEffect } from 'react';

// import { TextInput, Button, Text, ProgressBar } from 'react-native-paper';
// import axios from 'axios';
// import { useLocalSearchParams } from 'expo-router';
// import { ScrollView, StyleSheet, Alert, View } from 'react-native';

// const ResetPasswordScreen = () => {
//   const { token } = useLocalSearchParams(); // לוקח את הטוקן מה-URL אם קיים
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [confirm, setConfirm] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [step, setStep] = useState(token ? 2 : 1); // אם יש טוקן - ישר לשלב 2
//     axios.defaults.baseURL = 'http://10.0.2.2:4000';
//   // const sendResetEmail = async () => {
//   //   if (!email.trim()) {
//   //     return Alert.alert('שגיאה', 'נא להזין כתובת מייל');
//   //   }

//   //   try {
//   //     setLoading(true);
//   //     await axios.post('/api/users/request-password-reset', { email });
//   //     Alert.alert('נשלח', 'קישור לאיפוס נשלח למייל שלך');
//   //   } catch (err) {
//   //     Alert.alert('שגיאה', 'שליחת הטוקן נכשלה');
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };
// const sendResetEmail = async () => {
//   if (!email.trim()) {
//     return Alert.alert('שגיאה', 'נא להזין כתובת מייל');
//   }

//   // **נקודת ההנחה:** אתה צריך להשיג את ה-userId איכשהו.
//   // אם למשתמש אין userId זמין ב-frontend בשלב זה (כי הוא שכח סיסמה),
//   // ה-backend שלך יצטרך לשנות את הנתיב כדי לקבל רק את האימייל,
//   // או שתצטרך למצוא את ה-userId באמצעות האימייל ב-backend לפני שליחת הטוקן.
//   // למטרת הדוגמה, נניח שיש לך userId זמין כלשהו, לדוגמה מה-state או מ-params אם זה קיים.
//   // אם לא, זה אומר שצריך לשנות את ה-backend עבור הפונקציה הזו!
//   //
//   // **אפשרות סבירה יותר עבור "שכחתי סיסמה":** ה-backend אמור לקבל רק מייל,
//   // ולמצוא את המשתמש בעצמו כדי לייצר טוקן.
//   // אם זה המצב, ה-backend שלך צריך להיראות כך (ללא userId ב-params):
//   // export async function requestPasswordReset(req: Request, res: Response): Promise<void> {
//   //   const { email } = req.body;
//   //   try {
//   //     const user = await userModel.findOne({ email }); // למצוא לפי אימייל
//   //     if (!user) {
//   //       return res.status(404).json({ message: 'User not found' }); // או הודעה כללית למניעת Enumeration attacks
//   //     }
//   //     // ... שאר הלוגיקה
//   //   }
//   // }
//   //
//   // **אם ה-backend ששלחת הוא הקוד הסופי, אז אתה חייב להעביר userId בנתיב.**
//   // נניח שיש לך דרך להשיג את ה-userId, לדוגמה:
//   const someUserId = "YOUR_USER_ID_HERE"; // החלף ב-ID האמיתי של המשתמש (או תקן את ה-backend)

//   try {
//     setLoading(true);
//     // **שינוי הנתיב:**
//     await axios.post(`/api/users/${someUserId}/request-password-reset`, { email });
//     Alert.alert('נשלח', 'קישור לאיפוס נשלח למייל שלך');
//   } catch (err) {
//     console.error('Error in sending reset email:', err.response?.data || err.message); // לצרכי דיבוג
//     Alert.alert('שגיאה', 'שליחת הטוקן נכשלה');
//   } finally {
//     setLoading(false);
//   }
// };
//   // const resetPassword = async () => {
//   //   if (password.length < 8 || !/\d/.test(password) || !/[A-Za-z]/.test(password)) {
//   //     return Alert.alert('שגיאה', 'הסיסמה חייבת להכיל לפחות 8 תווים, אותיות ומספרים');
//   //   }
//   //   if (password !== confirm) {
//   //     return Alert.alert('שגיאה', 'הסיסמאות לא תואמות');
//   //   }

//   //   try {
//   //     setLoading(true);
//   //     await axios.post(`/api/users/reset-password?token=${token}`, { password });
//   //     Alert.alert('הצלחה', 'הסיסמה אופסה בהצלחה');
//   //     // ניווט להתחברות אפשרי כאן
//   //   } catch {
//   //     Alert.alert('שגיאה', 'איפוס נכשל');
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };
// const resetPassword = async () => {
//   if (password.length < 8 || !/\d/.test(password) || !/[A-Za-z]/.test(password)) {
//     return Alert.alert('שגיאה', 'הסיסמה חייבת להכיל לפחות 8 תווים, אותיות ומספרים');
//   }
//   if (password !== confirm) {
//     return Alert.alert('שגיאה', 'הסיסמאות לא תואמות');
//   }

//   // **נקודת ההנחה:** אתה צריך להשיג את ה-userId.
//   // אם הטוקן מכיל את ה-userId (כפי שנראה בקוד ה-backend שלך),
//   // אתה צריך לפענח את הטוקן ב-frontend כדי לקבל את ה-userId.
//   // לחלופין, ה-backend יכול לקבל רק את הטוקן והסיסמה,
//   // ולפענח את הטוקן *בעצמו* כדי למצוא את ה-userId.
//   // אם ה-backend ששלחת הוא הקוד הסופי, אתה חייב להעביר userId בנתיב.
//   const someUserId = "YOUR_USER_ID_FROM_TOKEN_OR_OTHER_SOURCE"; // לדוגמה, אם הטוקן מכיל את ה-ID

//   try {
//     setLoading(true);
//     // **שינוי הנתיב והפרמטר:**
//     await axios.post(`/api/users/${someUserId}/password-reset?token=${token}`, { password });
//     Alert.alert('הצלחה', 'הסיסמה אופסה בהצלחה');
//     // ניווט להתחברות אפשרי כאן
//   } catch (err) {
//     console.error('Error in password reset:', err.response?.data || err.message); // לצרכי דיבוג
//     Alert.alert('שגיאה', 'איפוס נכשל');
//   } finally {
//     setLoading(false);
//   }
// };
//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//    <Text style={styles.title}>איפוס סיסמה</Text>
// <View style={styles.stepIndicator}>
//   <View style={styles.stepContainer}>
//     <View style={[styles.circle, step >= 1 && styles.circleActive]}>
//       <Text style={[styles.stepText, step >= 1 && styles.stepTextActive]}>1</Text>
//     </View>
//     <Text style={[styles.stepLabel, step >= 1 && styles.stepLabelActive]}>אימות מייל</Text>
//   </View>

//   <View style={styles.line} />

//   <View style={styles.stepContainer}>
//     <View style={[styles.circle, step === 2 && styles.circleActive]}>
//       <Text style={[styles.stepText, step === 2 && styles.stepTextActive]}>2</Text>
//     </View>
//     <Text style={[styles.stepLabel, step === 2 && styles.stepLabelActive]}>איפוס סיסמה</Text>
//   </View>
// </View>


//       {step === 1 ? (
//         <>
//           <TextInput
//             label="אימייל"
//             value={email}
//             onChangeText={setEmail}
//             keyboardType="email-address"
//             autoCapitalize="none"
//             style={styles.input}
//           />
//           <Button mode="contained" onPress={sendResetEmail} loading={loading}>
//             שלח קישור לאיפוס
//           </Button>
//         </>
//       ) : (
//         <>
//           <TextInput
//             label="סיסמה חדשה"
//             value={password}
//             onChangeText={setPassword}
//             secureTextEntry
//             style={styles.input}
//           />
//           <TextInput
//             label="אישור סיסמה"
//             value={confirm}
//             onChangeText={setConfirm}
//             secureTextEntry
//             style={styles.input}
//           />
//           <Button mode="contained" onPress={resetPassword} loading={loading}>
//             אפס סיסמה
//           </Button>
//         </>
//       )}
//     </ScrollView>
//   );
// };

// export default ResetPasswordScreen;

// const styles = StyleSheet.create({
//   container: {
//     flexGrow: 1,
//     padding: 20,
//     justifyContent: 'flex-start',
//     backgroundColor: '#fff',
//   },
//   input: {
//     marginBottom: 16,
//   },
//   title: {
//     fontSize: 24,
//     marginBottom: 20,
//     alignSelf: 'center',
//   },

//   stepIndicator: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginBottom: 30,
//   },
  
//   stepContainer: {
//     alignItems: 'center',
//     width: 80,
//   },
  
//   circle: {
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     borderWidth: 2,
//     borderColor: '#ccc',
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#fff',
//   },
  
//   circleActive: {
//     borderColor: '#6200ee',
//     backgroundColor: '#6200ee',
//   },
  
//   stepText: {
//     color: '#999',
//     fontWeight: 'bold',
//   },
  
//   stepTextActive: {
//     color: '#fff',
//   },
  
//   stepLabel: {
//     marginTop: 6,
//     fontSize: 12,
//     color: '#999',
//     textAlign: 'center',
//   },
  
//   stepLabelActive: {
//     color: '#6200ee',
//     fontWeight: '600',
//   },
  
//   line: {
//     width: 40,
//     height: 2,
//     backgroundColor: '#ccc',
//     marginHorizontal: 4,
//     marginTop: 16,
//   },
  
// });
