import React from 'react';
import { useSelector } from 'react-redux';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { RootState } from '@/api/store';
import AdminDashboard from '../screens/AdminDashboard';
import ExpertDashboard from '../screens/ExpertDashboard';
import FavoritesAndPersonalized from '../screens/FavoritesAndPersonalized';

export default function DashboardScreen() {
  const currentUser = useSelector((state: RootState) => state.user.currentUser);
  const isUserAdmin = currentUser && 'role' in currentUser && currentUser.role === 'admin';
  const isUserExpert = currentUser && 'role' in currentUser && currentUser.role === 'expert';
  const isUser = currentUser && 'role' in currentUser && currentUser.role === 'user';

  if (isUserAdmin) {
    return <AdminDashboard />;
  }

  if (isUserExpert) {
    return <ExpertDashboard />;
  }

  if (isUser) {
    return < FavoritesAndPersonalized />;

  }

  return <View style={styles.container} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white', // Very light pink/red background
  }
});















// import React from 'react';
// import { useSelector } from 'react-redux';
// import { View, Text, StyleSheet } from 'react-native'; // וודא שמיובאים
// import { RootState } from '@/api/store'; // וודא שהנתיב ל-RootState נכון
// import AdminDashboard from '../screens/AdminDashboard';
// import ExpertDashboard from '../screens/ExpertDashboard';

// export default function DashboardScreen() {
//   const currentUser = useSelector((state: RootState) => state.user.currentUser);

//   const isUserAdmin = currentUser && 'role' in currentUser && currentUser.role === 'admin';
//   // const isUserExpert = currentUser && !('role' in currentUser);
//   const isUserExpert = currentUser && 'role' in currentUser && currentUser.role === 'expert';

//   if (isUserAdmin) {
//     return <AdminDashboard />;
//   }

//   if (isUserExpert) {
//     return <ExpertDashboard />;
//   }

//   return (
//     <View style={styles.container}>

//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
// });