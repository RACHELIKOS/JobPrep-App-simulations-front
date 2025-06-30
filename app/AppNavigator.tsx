import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AccountScreen from './(tabs)/account';

const Stack = createNativeStackNavigator<AppStackParamList>();

export default function AppNavigator() {
    
    return (
        <Stack.Navigator>
            <Stack.Screen name="Account Screen" component={AccountScreen} />
        </Stack.Navigator>
    )
}

export type AppStackParamList = {
    "Account Screen": undefined;
    EditProfileScreen: undefined;
};