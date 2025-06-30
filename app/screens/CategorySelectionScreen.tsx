// import React, { useEffect, useState } from 'react';
// import RNPickerSelect from 'react-native-picker-select';
// import { View, Text, StyleSheet, ScrollView, VirtualizedList, SafeAreaView, TouchableOpacity } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import * as Animatable from 'react-native-animatable';
// import { Picker } from '@react-native-picker/picker';
// import ModalSelector from 'react-native-modal-selector'
// import Icon from 'react-native-vector-icons/Ionicons';
// import { Image } from 'react-native';


// import { ProfessionalFields, imageMap } from './ProfessionalFieldsData';
// import SetPriceExpert from './SetPriceExpert';
// import { addCategoryToExpert } from '@/api/redux/slices/expertCategoriesSlice';
// import { useReduxDispatch, useReduxSelector } from '@/api/store';
// import { FlatList } from 'react-native-gesture-handler';
// import { CollapsedItem, Item } from 'react-native-paper/lib/typescript/components/Drawer/Drawer';
// import { SafeAreaProvider } from 'react-native-safe-area-context';

// const getItem = (data: any, index: number) => data[index];
// const getItemCount = (data: any) => data.length;
// const renderFieldItem = ({ item }: { item: { id: string, name: string } }) => (
//   <TouchableOpacity>
//     <Image source={imageMap[item.name]} />
//     <Text>{item.name}</Text>
//   </TouchableOpacity>
// );


// const CategorySelectionScreen = () => {
//   const myArray = useReduxSelector(state => state.expertCategories);
//   const [selectedCategory, setSelectedCategory] = useState<string>('');
//   const dispatch = useReduxDispatch();


//   return (
// <ScrollView contentContainerStyle={styles.scrollContainer}>
// <View style={styles.headerContainer}>
//   <Ionicons name="briefcase-outline" size={50} color='#f44336' />
//   <Text style={styles.title}>Professional Categories</Text>
//   <Text style={styles.subtitle}>
//     Select the professional field in which you would like to conduct a simulation:
//   </Text>
// </View>

//       <SafeAreaProvider>
//         <SafeAreaView style={styles.container} >
//           <VirtualizedList
//             data={ProfessionalFields}
//             initialNumToRender={ProfessionalFields.length}
//             renderItem={renderFieldItem}
//             keyExtractor={(item) => item.id}
//             getItem={getItem}
//             getItemCount={getItemCount}
//           />
//         </SafeAreaView>
//       </SafeAreaProvider>
//     </ScrollView>
//   );
// }

// export default CategorySelectionScreen;


// const styles = StyleSheet.create({
//   scrollContainer: {
//     flex: 1,
//     padding: 20,
//     backgroundColor: '#fff',
//   },
//   headerContainer: {
//     alignItems: 'center',
//     marginBottom: 20,
//   },
// title: {
//   fontSize: 32,
//   color: '#f44336',
//   fontWeight: "bold",
//   textAlign: "center",
//   marginTop: 10,
// },
//   subtitle: {
//     fontSize: 18,
//     color: '#f44336',
//     textAlign: "center",
//     marginTop: 10,
//   },
//   container: {
//     flex: 1,
//   },
//   item: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 12,
//     marginBottom: 12,
//     backgroundColor: '#E0F7F7',
//     borderRadius: 12,
//   },
//   image: {
//     width: 50,
//     height: 50,
//     borderRadius: 8,
//     marginRight: 15,
//   },
//   itemText: {
//     fontSize: 18,
//     color: '#f44336',
//   },
// });






import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  VirtualizedList,
  SafeAreaView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons, AntDesign } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { loadAllSimulationsCategories } from '@/api/redux/thunks/categoriesThunk';
import { AppDispatch, RootState } from '@/api/store';
import { useRouter } from 'expo-router';

import { ProfessionalFields, imageMap } from './ProfessionalFieldsData';

type FieldItem = { _id: string; name: string };


const CategorySelectionScreen = () => {
  const dispatch = useDispatch<AppDispatch>(); // your existing logic
  // const myArray = useReduxSelector(state => state.expertCategories);
  const getItem = (data: any, index: number) => data[index];
  const getItemCount = (data: any) => data.length;
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const categories = useSelector((state: RootState) => state.categories);
  const router = useRouter();

  const handleSpecialtySelection = (item: FieldItem) => {
    // router.push(`/screens/SetPriceExpert?categoryId=${item._id}`)
    router.push(`/screens/SetPriceExpert?categoryId=${item._id}&categoryName=${encodeURIComponent(item.name)}`);
    setSelectedCategory(item.name);
    console.log(`name: ${item.name} + id: ${item._id}`)
  }

  const renderFieldItem = ({ item }: { item: FieldItem }) => (
    <TouchableOpacity activeOpacity={0.7} style={styles.rowContainer} onPress={() => handleSpecialtySelection(item)}>
      <Image source={imageMap[item.name]} style={styles.thumbnail} />
      <Text style={styles.fieldText}>{item.name}</Text>
      <Ionicons
        name="add-circle-outline"
        size={28}
        color='#f44336'
        style={styles.plusIcon}
      />
    </TouchableOpacity>
  );

  useEffect(() => {
    dispatch(loadAllSimulationsCategories());
  }, [dispatch])

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <TouchableOpacity onPress={() => router.back()}>
        <AntDesign name="arrowleft" size={24} color="black" />
      </TouchableOpacity>
      {/* 1. Main header */}
      <View style={styles.headerContainer}>
        <Ionicons name="briefcase-outline" size={50} color='#f44336' />
        <Text style={styles.title}>Professional Categories</Text>
        <Text style={styles.subtitle}>
          Select the professional field in which you would like to conduct a simulation:
        </Text>
      </View>

      {/* 3. VirtualizedList of items */}
      <SafeAreaProvider>
        <SafeAreaView style={styles.listContainer}>
          <VirtualizedList
            data={categories.categories}
            initialNumToRender={10}
            renderItem={renderFieldItem}
            keyExtractor={(item: FieldItem) => item._id}
            getItem={getItem}
            getItemCount={getItemCount}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    </ScrollView>
  );
};
export default CategorySelectionScreen;

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  subtitle: {
    fontSize: 18,
    color: '#f44336',
    textAlign: "center",
    marginTop: 10,
  },
  title: {
    fontSize: 32,
    color: '#f44336',
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 10,
  },
  headerContainer: {
    paddingTop: -10,
    paddingBottom: 12,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
  },
  mainSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  sectionHeaderContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  sectionHeaderText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  listContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
  },
  thumbnail: {
    width: 48,
    height: 48,
    borderRadius: 4,
    marginRight: 16,
  },
  fieldText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  plusIcon: {
    marginLeft: 12,
  },
  separator: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginLeft: 20, // from left edge of thumbnail
  },
});














// import React, { useEffect, useState } from 'react';
// import RNPickerSelect from 'react-native-picker-select';
// import { View, Text, StyleSheet, ScrollView } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import * as Animatable from 'react-native-animatable';
// import { Picker } from '@react-native-picker/picker';
// import ModalSelector from 'react-native-modal-selector'
// import Icon from 'react-native-vector-icons/Ionicons';

// import { ProfessionalFields } from './ProfessionalFieldsData';
// import SetPriceExpert from './SetPriceExpert';
// import { addCategoryToExpert } from '@/api/redux/slices/expertCategoriesSlice';
// import { useReduxDispatch, useReduxSelector } from '@/api/store';

// const CategorySelectionScreen = () => {
//   const [selectedCategory, setSelectedCategory] = useState<string>('');
//   const [showAnimation, setShowAnimation] = useState(false);
//   const myArray = useReduxSelector(state => state.expertCategories);
//   const dispatch = useReduxDispatch();

//   useEffect(() => {
//     console.log(myArray);
//   }, [myArray]);

//   const handleCategoryChange = (value: string) => {
//     setSelectedCategory(value);
//     setShowAnimation(true);
//     dispatch(addCategoryToExpert({
//       expertId: '123',
//       category: value
//     }));
//     setTimeout(() => setShowAnimation(false), 1500); // reset animation
//   };

//   return (
//     <ScrollView contentContainerStyle={styles.scrollContainer}>
      // <View style={styles.headerContainer}>
      //   <Ionicons name="briefcase-outline" size={50} color="#2E8B57" />
      //   <Text style={styles.title}>Professional Categories</Text>
      //   <Text style={styles.subtitle}>
      //     Select the professional field in which you would like to conduct a simulation:
      //   </Text>
      // </View>

//       <View style={styles.pickerWrapper}>
//         <ModalSelector
//           data={ProfessionalFields.map(((field, index) => ({
//             key: index,
//             label: field.name,
//             value: field.name,
//           })))}
//           initValue='Select a Category...'
//           supportedOrientations={['landscape']}
//           scrollViewAccessibilityLabel='Scrollable options'
//           listItemAccessible={true}
//           onChange={(option) => handleCategoryChange(option.value)}
//         >
//           <View style={styles.dropDownArrow}>
//             <Text>{selectedCategory || 'Select a Category...'}</Text>
//             <Icon name='chevron-down-outline' size={20} />
//           </View>
//         </ModalSelector>
//       </View>

//       {showAnimation && selectedCategory && (
//         <Animatable.View animation="bounceIn" style={styles.selectedContainer}>
//           <Ionicons name="checkmark-circle-outline" size={28} color="#2E8B57" />
//           <Text style={styles.selectedText}>
//             Category Selected: {selectedCategory}
//           </Text>
//         </Animatable.View>
//       )}

//       {!showAnimation && (
//         <View style={styles.selectedContainer}>
//           <Ionicons name="checkmark-circle-outline" size={28} color="#2E8B57" />
//           <Text style={styles.selectedText}>
//             {selectedCategory ? `Category Selected: ${selectedCategory}` : 'No Category Selected'}
//           </Text>
//         </View>
//       )}

//       <View style={styles.divider} />
//       <SetPriceExpert />
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   scrollContainer: {
//     flexGrow: 1,
//     padding: 20,
//     backgroundColor: '#fff',
//   },
//   headerContainer: {
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   title: {
//     fontSize: 32,
//     color: '#008080',
//     fontWeight: "bold",
//     textAlign: "center",
//     marginTop: 10,
//   },
//   subtitle: {
//     fontSize: 18,
//     color: '#008080',
//     textAlign: "center",
//     marginTop: 10,
//   },
//   pickerWrapper: {
//     width: '80%',
//     alignSelf: 'center',
//     marginVertical: 20,
//     position: 'relative',
//   },
//   selectedContainer: {
//     alignItems: 'center',
//     marginBottom: 20,
//     gap: 5,
//   },
//   selectedText: {
//     fontSize: 18,
//     color: '#008080',
//     textAlign: 'center',
//   },
//   divider: {
//     height: 1,
//     backgroundColor: '#008080',
//     marginVertical: 20,
//     width: '100%',
//     alignSelf: 'center',
//   },
//   dropDownArrow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: 10,
//     borderWidth: 1,
//     borderRadius: 5,
//   }
// });

// const pickerSelectStyles = {
//   inputIOS: {
//     fontSize: 16,
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//     borderWidth: 1.5,
//     borderColor: '#008080',
//     borderRadius: 12,
//     backgroundColor: '#E0F7F7',
//     color: '#004D4D',
//     paddingRight: 30,
//     shadowColor: '#008080',
//     shadowOffset: { width: 0, height: 3 },
//     shadowOpacity: 0.2,
//     shadowRadius: 5,
//   },
//   inputAndroid: {
//     height: 50,
//     width: 300,
//     fontSize: 16,
//     paddingVertical: 12,
//     paddingHorizontal: 1,
//     borderWidth: 15,
//     borderColor: '#008080',
//     borderRadius: 12,
//     backgroundColor: '#E0F7F7',
//     color: '#004D4D',
//     paddingRight: 30,
//     // elevation: 2,
//   },
//   iconContainer: {
//     top: 16,
//     right: 12,
//   },
//   placeholder: {
//     color: '#008080',
//     fontSize: 16,
//   },
// };


// export default CategorySelectionScreen;