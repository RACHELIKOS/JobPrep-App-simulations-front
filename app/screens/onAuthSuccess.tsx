// App.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AuthScreen from './AuthScreenA'; // וודא שהנתיב נכון

const onAuthSuccess : React.FC = () => {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authMethod, setAuthMethod] = useState<'email' | 'google' | null>(null);

  const handleAuthSuccess = (token: string, method: 'email' | 'google') => {
    setAuthToken(token);
    setAuthMethod(method);
    console.log(`טוקן התקבל: ${token}, שיטה: ${method}`);
    // כאן תוכל לשמור את הטוקן ב-AsyncStorage או ב-Redux
    // ולנווט למסך הראשי של האפליקציה
  };

  if (authToken) {
    // אם המשתמש מחובר, הצג את מסך הבית
    return (
      <View style={styles.loggedInContainer}>
        <Text style={styles.loggedInText}>ברוך הבא למערכת!</Text>
        <Text style={styles.loggedInText}>התחברת דרך: {authMethod === 'email' ? 'אימייל וסיסמה' : 'גוגל'}</Text>
        {/* <Text style={styles.loggedInText}>הטוקן שלך: {authToken}</Text> */}
        <Text style={styles.loggedInText}>כאן יהיה התוכן הראשי של האפליקציה</Text>
      </View>
    );
  }

  // אם המשתמש לא מחובר, הצג את מסך ההתחברות/הרשמה
  return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
};

const styles = StyleSheet.create({
  loggedInContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0ffe0',
    padding: 20,
  },
  loggedInText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#28a745',
  },
});

export default onAuthSuccess ;