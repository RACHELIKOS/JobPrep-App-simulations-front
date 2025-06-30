//this code is designed
//but does not allow to see the further incomes
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
} from 'react-native';
import React, { useEffect } from 'react';
import { RootState, useReduxDispatch } from '@/api/store';
import { loadExpertDashboardFromLocalStorage } from '@/api/redux/thunks/expertThunk';
import { useSelector } from 'react-redux';
import { Rating } from 'react-native-ratings';
import { Ionicons, FontAwesome5, MaterialIcons, Entypo } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import SwitchSelector from 'react-native-switch-selector';
import RNPickerSelect from 'react-native-picker-select'

import { GetMonthlyIncommingWithMonthsLimit, GetRecentSimulationsWithDaysLimit } from '@/api/redux/services/ExpertService';
import { logInUser } from '@/api/redux/thunks/userThunk';

const ExpertDashboard = () => {
    const dispatch = useReduxDispatch();
    const expertId = '680747ac22a9b7f071152b97';

    const expertDashboard = useSelector(
        (state: RootState) => state.expertDashboard.expertDashboard
    );

    useEffect(() => {
        if (expertId) {
            // dispatch(
            //     logInUser({
            //         userId: expertId,
            //         userFirstName: "Mike",
            //         userLastName: "Johnson",
            //         userEmail: "mike@gmail.com",
            //         userPhoneNumber: "15247854985",
            //         role: "user",
            //     })
            // );
            dispatch(loadExpertDashboardFromLocalStorage(expertId));
        }
    }, [expertId]);

    return (
        <ScrollView contentContainerStyle={styles.container}>

            {/* average rating: */}
            <View style={styles.headerRow}>
                <View style={styles.headerLeft}>
                    <Ionicons name="analytics" size={28} color='#f00' />
                    <Text style={styles.header}>Expert's Dashboard</Text>
                </View>
                <TouchableOpacity onPress={() => dispatch(loadExpertDashboardFromLocalStorage(expertId))}>
                    <Ionicons name="refresh" size={24} color='#f00' />
                </TouchableOpacity>
            </View>

            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <MaterialIcons name="star-rate" size={20} color="#FFD700" />
                    <Text style={styles.sectionTitle}>Average Rating</Text>
                </View>
                <View style={styles.ratingRow}>
                    <Rating
                        type='star'
                        ratingCount={5}
                        imageSize={24}
                        readonly
                        startingValue={expertDashboard?.avgRating ?? 0}
                    />
                    <Text style={styles.ratingText}>
                        {expertDashboard?.avgRating?.toFixed(1) ?? '-'}
                    </Text>
                </View>
            </View>

            {/* monthly incomes: */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Entypo name="wallet" size={18} color='#f00' />
                    <Text style={styles.sectionTitle}>Recent Incomes</Text>
                </View>

                {expertDashboard?.currentIncome ? (
                    Object.entries(expertDashboard.currentIncome).map(([month, income]) => (
                        <>
                            <Text style={styles.incomeItem} key={month}>
                                {month}: <Text style={styles.incomeValue}>${income as any}</Text>
                            </Text>
                        </>
                    ))
                ) : (
                    <Text style={styles.value}>No data available</Text>
                )}
                <SwitchSelector
                    initial={0}
                    hasPadding
                    buttonColor='#f00'
                    style={styles.switchSelector}
                    onPress={value => GetMonthlyIncommingWithMonthsLimit(expertId, value)
                        .then(data => {
                            console.log('Fetched income data:', data);
                        })}
                    options={[
                        { label: "6 months", value: "6" },
                        { label: "12 months", value: "12" },
                        { label: "view all", value: "36" },
                    ]}
                />
            </View>

            {/* recent simulations: */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <FontAwesome5 name="calendar-check" size={18} color='#f00' />
                    <Text style={styles.sectionTitle}>Recent Simulations</Text>

                </View>
                <View style={styles.pickerWrapper}>
                    <RNPickerSelect
                        onValueChange={(value) => GetRecentSimulationsWithDaysLimit(expertId, value)}
                        placeholder={{ label: "recent week", value: null }}
                        items={[
                            { label: 'recent 2 weeks', value: '2' },
                            { label: 'recent 3 weeks', value: '3' },
                            { label: 'recent month', value: '4' },
                            { label: 'recent 2 months', value: '8' },
                            { label: 'view all', value: '10' },
                        ]}
                        style={pickerSelectStyles}
                    />
                </View>
                <View>
                    {expertDashboard?.simulations && expertDashboard.simulations.length > 0 ? (
                        expertDashboard.simulations.map((sim: any, index: number) => {
                            const startTime = sim.startTime?.split('T')[1]?.substring(0, 5) || '';
                            const endTime = sim.endTime?.split('T')[1]?.substring(0, 5) || '';
                            const displayDate = sim.date || 'N/A';
                            return (
                                <View key={index} style={styles.simulationCard}>
                                    <View style={styles.simulationHeader}>
                                        <FontAwesome5 name="clock" size={16} color='#f00' />
                                        <Text style={styles.simulationDate}>{displayDate}</Text>
                                    </View>

                                    <Text style={styles.simulationText}>{startTime} - {endTime}</Text>

                                    <Text style={styles.simulationText}>
                                        Status: <Text style={{ fontWeight: '600' }}>{sim?.status === 'completed' ? 'Completed' : sim?.status}</Text>
                                    </Text>

                                    <Text style={styles.simulationText}>
                                        Duration: <Text style={{ fontWeight: '600' }}>{sim?.duratoin} min</Text>
                                    </Text>

                                    <Text style={styles.simulationText}>
                                        Comment: <Text style={{ fontWeight: '600' }}>{sim?.comment || 'No comment provided'}</Text>
                                    </Text>

                                    {sim?.issueReported && (
                                        <Text style={[styles.simulationText, { color: '#cc0000', fontWeight: '600' }]}>
                                            ⚠️ Issue Reported
                                        </Text>
                                    )}

                                    <View style={styles.ratingRow}>
                                        <Rating
                                            type='star'
                                            ratingCount={5}
                                            imageSize={18}
                                            readonly
                                            startingValue={sim?.rating}
                                        />
                                        <Text style={styles.ratingText}>
                                            {sim?.rating?.toFixed(1) ?? '-'}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })
                    ) : (
                        <Text style={styles.value}>No Recent Simulations Found</Text>
                    )}
                </View>


            </View>

        </ScrollView >
    );
};

export default ExpertDashboard;

const styles = StyleSheet.create({
    container: {
        padding: 10,
        backgroundColor: '#F0F4F8',
        flexGrow: 1,
    },
    header: {
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#f00',
        textAlign: 'center',
    },
    card: {
        backgroundColor: '#fff',
        padding: 16,
        marginBottom: 16,
        borderRadius: 12,
        elevation: 4,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 10,
        color: '#333',
    },
    value: {
        fontSize: 16,
        color: '#444',
    },
    incomeItem: {
        fontSize: 16,
        marginBottom: 4,
        color: '#333',
    },
    incomeValue: {
        fontWeight: '600',
        color: '#f00',
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    ratingText: {
        marginLeft: 8,
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
    },
    switchSelector: {
        height: 30,
        marginVertical: 10,
        borderRadius: 8,
    },
    simulationCard: {
        backgroundColor: '#fefefe',
        padding: 14,
        marginBottom: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#d0e8e8',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    simulationHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
        gap: 6,
    },
    simulationDate: {
        fontSize: 16,
        fontWeight: '600',
        color: '#f00',
    },
    simulationText: {
        fontSize: 14,
        marginBottom: 4,
        color: '#333',
    },
    pickerWrapper: {
        marginTop: -20,
        width: 180,
        alignSelf: 'flex-end',
        borderColor: '#000',
    },

});

const pickerSelectStyles = StyleSheet.create({
    inputIOS: {
        fontSize: 16,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#000', // black border
        borderRadius: 8,
        color: '#000',
        backgroundColor: '#fefefe',
        textAlign: 'left',
    },
    inputAndroid: {
        fontSize: 16,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#000', // black border
        borderRadius: 8,
        color: '#000',
        backgroundColor: '#fefefe',
        textAlign: 'right',
        height: 50,
    },
    placeholder: {
        color: '#555',
        fontSize: 14,
    },
});
