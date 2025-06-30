import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSelector } from 'react-redux';
import { useReduxDispatch, RootState } from '@/api/store';


export default function TabLayout() {
  const colorScheme = useColorScheme();

  const currentUserData = useSelector((state: RootState) => state.user.currentUser);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            position: 'absolute',
          },
          default: {},
        }),
      }}>

      <Tabs.Screen
        name="index" // Maps to app/index.tsx (HomeScreen)
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) =>
            <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />

      <Tabs.Screen
        name="search"
        options={{
          title: "Search",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="magnifyingglass" color={color} />
          )
        }}
      />

      <Tabs.Screen
        name="account"
        options={{
          title: "Me",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="person.crop.circle.fill" color={color} />
          ),
        }}
      />
      {currentUserData?.role === 'user' ?
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Favourites",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name='heart.circle.fill' color={color} />
            ),
          }}
        /> :
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Dashboard",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name='person.crop.circle.fill' color={color} />
            ),
          }}
        />

      }

    </Tabs>
  );
}








// import { Tabs } from 'expo-router';
// import React from 'react';
// import { Platform } from 'react-native';

// import { HapticTab } from '@/components/HapticTab';
// import { IconSymbol } from '@/components/ui/IconSymbol';
// import TabBarBackground from '@/components/ui/TabBarBackground';
// import { Colors } from '@/constants/Colors';
// import { useColorScheme } from '@/hooks/useColorScheme';

// export default function TabLayout() {
//   const colorScheme = useColorScheme();

//   return (
//     <Tabs
//       screenOptions={{
//         tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
//         headerShown: false,
//         tabBarButton: HapticTab,
//         tabBarBackground: TabBarBackground,
//         tabBarStyle: Platform.select({
//           ios: {
//             position: 'absolute',
//           },
//           default: {},
//         }),
//       }}>

//       <Tabs.Screen
//         name="index" // Maps to app/index.tsx (HomeScreen)
//         options={{
//           title: 'Home',
//           tabBarIcon: ({ color }) =>
//             <IconSymbol size={28} name="house.fill" color={color} />,
//         }}
//       />

//       <Tabs.Screen
//         name="search"
//         options={{
//           title: "Search",
//           tabBarIcon: ({ color }) => (
//             <IconSymbol size={28} name="magnifyingglass" color={color} />
//           )
//         }}
//       />

//       <Tabs.Screen
//         name="account"
//         options={{
//           title: "Me",
//           tabBarIcon: ({ color }) => (
//             <IconSymbol size={28} name="person.crop.circle.fill" color={color} />
//           ),
//         }}
//       />

//         <Tabs.Screen
//           name="dashboard"
//           options={{
//             title: "Dashboard",
//             tabBarIcon: ({ color }) => (
//               <IconSymbol size={28} name='person.crop.circle.fill' color={color} />
//             ),
//           }}
//         />
    
//     </Tabs>
//   );
// }