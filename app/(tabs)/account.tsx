// ////this is Rachely's better code:
// import React, { useEffect } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   Image,
//   ScrollView,
//   Alert
// } from 'react-native';
// import { useSelector } from 'react-redux';
// import { useReduxDispatch, RootState } from '@/api/store';
// import { logoutUser, loadUserSession } from '@/api/redux/thunks/userThunk';
// import { AntDesign, MaterialIcons, Feather, Ionicons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import { removeUser } from '@/api/redux/slices/userSlice';

// const AccountScreen = () => {
//   const dispatch = useReduxDispatch();
//   const currentUserData = useSelector((state: RootState) => state.user.currentUser);
//   const router = useRouter();

//   const isUserExpert = currentUserData?.role === 'expert';
//   const isUserAdmin = currentUserData?.role === 'admin';
//   const isUserRegular = currentUserData?.role === 'user'; //

//   useEffect(() => {
//     if (!currentUserData) {
//       console.log("AccountScreen: No user data, dispatching loadUserSession.");
//       dispatch(loadUserSession());
//     }
//   }, [currentUserData, , dispatch]);


//   if (!currentUserData) {
//     router.push('/')
//     // console.log("AccountScreen: No user logged in after session load. Redirecting.");
//     // setTimeout(() => {
//     //   router.push('/')
//     //   // router.replace('/screens/AuthComponent');
//     //   Alert.alert("Login Required", "Please log in to view your profile.", [{ text: "OK" }]);
//     // }, 50);
//     // return (
//     //   <View style={styles.centeredContainer}>
//     //     <Text style={styles.messageText}>Redirecting to login...</Text>
//     //   </View>
//     // );
//   }


//   const menuItems = [
//     {
//       icon: <Feather name="trash-2" size={20} color="black" />,
//       label: 'Delete Account',
//       onPress: () => router.push('/screens/DeleteUserAccount'),
//     },
//     {
//       icon: <Feather name="rotate-ccw" size={20} color="black" />,
//       label: 'Reset Password',
//       onPress: () => router.push('/screens/ResetPasswordScreen'),
//     },
//     {
//       icon: <AntDesign name="hearto" size={20} />,
//       label: 'Favourites',
//       onPress: () =>
//         router.push({
//           pathname: '/screens/FavoritesAndPersonalized',
//           params: { mode: 'favorites' },
//         }),
//     },
//     {
//       icon: <Feather name="star" size={20} />,
//       label: 'Rating',
//       onPress: () => router.push('/screens/ExpertRating'),
//     },
//   ];

//   return (
//     <ScrollView style={styles.scrollView}>
//       <View style={styles.container}>
//         <View style={styles.headerContainer}>
//           <TouchableOpacity onPress={() => router.back()}>
//             <AntDesign name="arrowleft" size={24} color="black" />
//           </TouchableOpacity>
//           <Text style={styles.header}>My Profile</Text>
//           <TouchableOpacity>
//             <Feather name="settings" size={24} color="black" />
//           </TouchableOpacity>
//         </View>

//         <View style={styles.profileSection}>
//           <View style={styles.profileRow}>
//             <View style={styles.avatarWrapper}>
//               <Image
//                 source={{ uri: 'https://i.pravatar.cc/150?img=3' }}
//                 style={styles.avatar}
//               />
//               <TouchableOpacity style={styles.cameraIcon}>
//                 <Feather name="camera" size={16} color='#000' />
//               </TouchableOpacity>
//             </View>
//             <View style={styles.userInfo}>
//               <Text style={styles.name}>
//                 {/* כאן currentUserData בטוח מוגדר */}
//                 {
//                   currentUserData?.role === 'user' || currentUserData?.role === 'admin'
//                     ? currentUserData.userName
//                     : currentUserData?.role === 'expert'
//                       ? `${currentUserData.firstName} ${currentUserData.lastName}`
//                       : "Guest"
//                 }
//               </Text>

//               <Text style={styles.username}>{currentUserData?.email}</Text>

//               <TouchableOpacity
//                 style={styles.editButton}
//                 onPress={() => {
//                   console.log("Navigating to updateDetails");
//                   router.push("/screens/UpdateDetails");
//                 }}
//               >
//                 <Text style={styles.editText}>Edit Profile</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>

//         <TouchableOpacity style={styles.actionButton} onPress={() => router.push({ pathname: '/screens/SimulationHistory', params: { id: currentUserData?._id } })}>
//           <Feather name="calendar" size={18} color='#f00' />
//           <Text style={styles.actionText}>Simulations History</Text>
//         </TouchableOpacity>

//         {isUserExpert && (
//           <View style={styles.expertActionsContainer}>
//             <Text style={styles.sectionTitle}>Expert Actions</Text>

//             <TouchableOpacity style={styles.actionButton} onPress={() => router.push({ pathname: '/screens/ExpertAppointmentsHistory', params: { id: currentUserData._id } })}>
//               <Feather name="calendar" size={18} color='#f00' />
//               <Text style={styles.actionText}>Simulations History for Expert</Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/screens/ExpertReports')}>
//               <Feather name="file-text" size={18} color='#f00' />
//               <Text style={styles.actionText}>Tax Reports</Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/screens/ExpertManagement')}>
//               <Feather name="settings" size={18} color='#f00' />
//               <Text style={styles.actionText}>Management</Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.actionButton}
//               onPress={() =>
//                 router.push({
//                   pathname: '/screens/ExpertAppointmentsHistory',
//                   params: { pendingSimulations: 'true' },
//                 })
//               }
//             >
//               <Feather name="clock" size={18} color='#f00' />
//               <Text style={styles.actionText}>Pending Simulations</Text>
//             </TouchableOpacity>
//           </View>
//         )}

//         <View style={styles.menu}>
//           {menuItems.map((item, idx) => (
//             <TouchableOpacity key={idx} style={styles.menuItem} onPress={item.onPress}>
//               <View style={styles.menuLeftSection}>
//                 {item.icon}
//                 <Text style={styles.menuText}>{item.label}</Text>
//               </View>
//               <Feather name="chevron-right" size={18} color="#999" />
//             </TouchableOpacity>
//           ))}
//         </View>

//         <TouchableOpacity style={styles.logout} onPress={() => {
//           dispatch(removeUser());
//           logoutUser();
//           router.push('/');
//           console.log(useSelector((state: RootState) => state.user.currentUser), "User logged out and redirected to home.");
//         }}>
//           <Feather name="log-out" size={20} color="#f00" />
//           <Text style={styles.logoutText}>Log out</Text>
//         </TouchableOpacity>
//       </View>
//     </ScrollView>
//   );
// };


// const styles = StyleSheet.create({
//   // סגנונות חדשים למצב טעינה/הפניה
//   centeredContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#fff', // רקע לבן כדי שלא יהיה שקוף
//   },
//   messageText: {
//     marginTop: 10,
//     fontSize: 16,
//     color: '#555',
//   },
//   // שאר הסגנונות שלך...
//   expertActionsContainer: {
//     backgroundColor: '#fff',
//     padding: 16,
//     borderRadius: 12,
//     marginVertical: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 12,
//   },
//   actionButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 10,
//   },
//   actionText: {
//     marginLeft: 10,
//     fontSize: 16,
//     color: '#333',
//   },
//   scrollView: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   container: {
//     paddingHorizontal: 15,
//     paddingTop: 15,
//   },
//   headerContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   header: {
//     fontSize: 20,
//     fontWeight: 'bold',
//   },
//   profileSection: {
//     marginTop: 10,
//     marginBottom: 20,
//     alignItems: 'center',
//     marginLeft: 50,
//   },
//   profileCard: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   profileLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   profileRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 20,
//   },
//   avatarContainer: {
//     position: 'relative',
//     marginRight: 15,
//   },
//   avatar: {
//     width: 100,
//     height: 100,
//     borderRadius: 50,
//   },
//   avatarWrapper: {
//     position: 'relative',
//     marginBottom: 10,
//   },
//   cameraIcon: {
//     position: 'absolute',
//     bottom: 0,
//     right: 0,
//     backgroundColor: '#fff',
//     padding: 5,
//     borderRadius: 15,
//   },
//   userInfo: {
//     flex: 1,
//     justifyContent: 'center',
//   },
//   name: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#000',
//   },
//   username: {
//     fontSize: 14,
//     color: '#888',
//     marginBottom: 10,
//   },
//   editButton: {
//     backgroundColor: '#f44336',
//     paddingHorizontal: 20,
//     paddingVertical: 8,
//     borderRadius: 20,
//     alignSelf: 'flex-start',
//   },
//   editText: {
//     color: '#fff',
//     fontWeight: '600',
//     fontSize: 14,
//   },
//   menu: {
//     marginTop: 20,
//     borderTopWidth: StyleSheet.hairlineWidth,
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderColor: '#eee',
//     paddingVertical: 5,
//   },
//   menuItem: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingVertical: 12,
//   },
//   menuLeftSection: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 15,
//     marginLeft: 10,
//   },
//   menuText: {
//     fontSize: 16,
//   },
//   logout: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginTop: 30,
//     marginLeft: 10,
//   },
//   logoutText: {
//     marginLeft: 15,
//     color: '#f00',
//     fontWeight: '600',
//     fontSize: 16,
//   },
// });


// export default AccountScreen;
import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert
} from 'react-native';
import { useSelector } from 'react-redux';
import { useReduxDispatch, RootState } from '@/api/store'; // ודא שהנתיב הזה נכון
import { logoutUser, loadUserSession } from '@/api/redux/thunks/userThunk'; // ודא שהנתיב הזה נכון
import { AntDesign, MaterialIcons, Feather, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { removeUser } from '@/api/redux/slices/userSlice'; // ודא שהנתיב הזה נכון

const AccountScreen = () => {
  const dispatch = useReduxDispatch();
  const currentUserData = useSelector((state: RootState) => state.user.currentUser); // קבל את המשתמש פעם אחת
  const router = useRouter();

  const isUserExpert = currentUserData?.role === 'expert';
  const isUserAdmin = currentUserData?.role === 'admin';
  const isUserRegular = currentUserData?.role === 'user';

  useEffect(() => {
    // טען את סשן המשתמש רק אם אין נתוני משתמש כרגע בסטור
    if (!currentUserData) {
      console.log("AccountScreen: No user data, dispatching loadUserSession.");
      dispatch(loadUserSession());
    }
  }, [currentUserData, dispatch]); // תלויות: currentUserData ו-dispatch

  // אם אין נתוני משתמש גם לאחר ניסיון הטעינה, נתב מחדש לדף הבית/התחברות
  if (!currentUserData) {
    // השתמש ב-replace כדי למנוע יצירת היסטוריה שגויה
    router.replace('/');
    // חשוב מאוד להחזיר null או רכיב טעינה כדי למנוע רינדור של שאר הקומפוננטה
    // לפני שהניתוב מחדש הושלם.
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.messageText}>Redirecting to login...</Text>
      </View>
    );
  }

  const menuItems = [
    {
      icon: <Feather name="trash-2" size={20} color="black" />,
      label: 'Delete Account',
      onPress: () => router.push('/screens/DeleteUserAccount'),
    },
    {
      icon: <Feather name="rotate-ccw" size={20} color="black" />,
      label: 'Reset Password',
      onPress: () => router.push('/screens/ResetPasswordScreen'),
    },
    {
      icon: <AntDesign name="hearto" size={20} />,
      label: 'Favourites',
      onPress: () =>
        router.push({
          pathname: '/screens/FavoritesAndPersonalized',
          params: { mode: 'favorites' },
        }),
    },
    {
      icon: <Feather name="star" size={20} />,
      label: 'Rating',
      onPress: () => router.push('/screens/ExpertRating'),
    },
  ];

  return (
    <ScrollView style={styles.scrollView}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => router.back()}>
            <AntDesign name="arrowleft" size={24} color="black" />
          </TouchableOpacity>
          <Text style={styles.header}>My Profile</Text>
          <TouchableOpacity>
            <Feather name="settings" size={24} color="black" />
          </TouchableOpacity>
        </View>

        <View style={styles.profileSection}>
          <View style={styles.profileRow}>
            <View style={styles.avatarWrapper}>
              <Image
                source={{ uri: 'https://i.pravatar.cc/150?img=3' }}
                style={styles.avatar}
              />
              <TouchableOpacity style={styles.cameraIcon}>
                <Feather name="camera" size={16} color='#000' />
              </TouchableOpacity>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.name}>
                {/* כאן currentUserData בטוח מוגדר בגלל הבדיקה למעלה */}
                {
                  currentUserData.role === 'user' || currentUserData.role === 'admin'
                    ? currentUserData.userName
                    : currentUserData.role === 'expert'
                      ? `${currentUserData.firstName} ${currentUserData.lastName}`
                      : "Guest"
                }
              </Text>

              <Text style={styles.username}>{currentUserData.email}</Text>

              <TouchableOpacity
                style={styles.editButton}
                onPress={() => {
                  console.log("Navigating to updateDetails");
                  router.push("/screens/UpdateDetails");
                }}
              >
                <Text style={styles.editText}>Edit Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={() => router.push({ pathname: '/screens/SimulationHistory', params: { id: currentUserData._id } })}>
          <Feather name="calendar" size={18} color='#f00' />
          <Text style={styles.actionText}>Simulations History</Text>
        </TouchableOpacity>

        {isUserExpert && (
          <View style={styles.expertActionsContainer}>
            <Text style={styles.sectionTitle}>Expert Actions</Text>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push({ pathname: '/screens/ExpertAppointmentsHistory', params: { id: currentUserData._id } })}>
              <Feather name="calendar" size={18} color='#f00' />
              <Text style={styles.actionText}>Simulations History for Expert</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/screens/ExpertReports')}>
              <Feather name="file-text" size={18} color='#f00' />
              <Text style={styles.actionText}>Tax Reports</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/screens/ExpertManagement')}>
              <Feather name="settings" size={18} color='#f00' />
              <Text style={styles.actionText}>Management</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() =>
                router.push({
                  pathname: '/screens/ExpertAppointmentsHistory',
                  params: { pendingSimulations: 'true' },
                })
              }
            >
              <Feather name="clock" size={18} color='#f00' />
              <Text style={styles.actionText}>Pending Simulations</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.menu}>
          {menuItems.map((item, idx) => (
            <TouchableOpacity key={idx} style={styles.menuItem} onPress={item.onPress}>
              <View style={styles.menuLeftSection}>
                {item.icon}
                <Text style={styles.menuText}>{item.label}</Text>
              </View>
              <Feather name="chevron-right" size={18} color="#999" />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logout} onPress={() => {
          // dispatch(removeUser()); // נקה את הסטור ב-Redux
          dispatch(logoutUser());
          router.push('/'); // נתב לדף הבית
          // אין להשתמש ב-useSelector כאן, ה-currentUserData כבר התעדכן ל-null
          console.log("User logged out and redirected to home.");
        }}>
          <Feather name="log-out" size={20} color="#f00" />
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};


const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  messageText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
  },
  expertActionsContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  actionText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  profileSection: {
    marginTop: 10,
    marginBottom: 20,
    alignItems: 'center',
    marginLeft: 50,
  },
  profileCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 10,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 5,
    borderRadius: 15,
  },
  userInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  username: {
    fontSize: 14,
    color: '#888',
    marginBottom: 10,
  },
  editButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  editText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  menu: {
    marginTop: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#eee',
    paddingVertical: 5,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  menuLeftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginLeft: 10,
  },
  menuText: {
    fontSize: 16,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
    marginLeft: 10,
  },
  logoutText: {
    marginLeft: 15,
    color: '#f00',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default AccountScreen;