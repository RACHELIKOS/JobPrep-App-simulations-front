import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons, Entypo } from '@expo/vector-icons';
import React from 'react';

const DeleteUserAccount = () => {
  const handleDeleteBtnPress = () => {
    router.push('/screens/DeleteAccountScreen');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>We are sorry to see you leave</Text>
      <Text style={styles.subHeaderText}>If you delete your account:</Text>

      <View style={styles.item}>
        <MaterialIcons name="lock-outline" size={24} color="black" />
        <Text style={styles.itemText}>You will lose access to your purchase history</Text>
      </View>

      <View style={styles.item}>
        <Entypo name="list" size={24} color="black" />
        <Text style={styles.itemText}>
          You will lose all data associated with the app including your information,
          the company information and all the related employees information
        </Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleDeleteBtnPress}>
        <Text style={styles.buttonText}>Delete Account</Text>
      </TouchableOpacity>
    </View>
  );
};

export default DeleteUserAccount;

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: 'white',
    flex: 1,
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
  },
  subHeaderText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  itemText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    backgroundColor: 'black',
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
});











// import { StyleSheet, Modal, Pressable, Text, View, TextInput, ScrollView, ActivityIndicator, Button, TouchableOpacity, Alert } from 'react-native';
// import { router } from 'expo-router';
// import React, { useState } from 'react';


// const DeleteUserAccount = () => {

//     const handleDeleteBtnPress = () => {
//         router.push('/(tabs)/delete-account/stack')
//     }

//     return (
//         <>
//             <Text>We are sorry to see you leave </Text>
//             <Text>if you delete your account:</Text>
//             <Text>You will lose access to your simulations history</Text>
//             <Text>You will lose all data associated with the app including your information,
//                 the company information and all related employees information</Text>
//             <TouchableOpacity
//                 // style={}
//                 onPress={handleDeleteBtnPress}>
//                 <Text>Delete Account</Text>
//             </TouchableOpacity>
//         </>
//     );
// }

// export default DeleteUserAccount;


// const styles = StyleSheet.create({
//     container: {
//         padding: 20,
//     },
//     title: {
//         fontSize: 20,
//         fontWeight: '600',
//         marginBottom: 10,
//     },
//     subtitle: {
//         marginBottom: 20,
//         fontSize: 16,
//     },
//     inputWrapper: {
//         marginBottom: 15,
//     },
//     inputRow: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         borderWidth: 1,
//         borderColor: '#ccc',
//         borderRadius: 6,
//         paddingHorizontal: 10,
//         paddingVertical: 5,
//     },
//     input: {
//         flex: 1,
//         padding: 10,
//     },
//     eye: {
//         fontSize: 18,
//         marginLeft: 10,
//     },
//     errorText: {
//         color: 'red',
//         fontSize: 12,
//         marginTop: 5,
//     },
//     button: {
//         backgroundColor: '#008080',
//         padding: 12,
//         borderRadius: 6,
//         marginTop: 20,
//         alignItems: 'center',
//     },
//     buttonDisabled: {
//         backgroundColor: '#ccc',
//     },
//     buttonText: {
//         color: 'white',
//         fontWeight: '600',
//     },
// });