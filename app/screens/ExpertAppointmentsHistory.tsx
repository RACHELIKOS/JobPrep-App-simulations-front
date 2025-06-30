import { StyleSheet, Text, View, TouchableOpacity, FlatList } from 'react-native';
import React, { useEffect, useState, useMemo } from 'react';
import { Icon, color } from '@rneui/base';
import { Divider } from 'react-native-elements';
import { format } from 'date-fns';
import { Rating } from 'react-native-ratings';
import { ScrollView } from 'react-native';
import { useReduxDispatch, RootState } from '@/api/store';
import { logInUser } from '@/api/redux/thunks/userThunk';
import { saveSimulationsForApprovalToLocalStorage } from '@/api/redux/thunks/expertThunk';
import { useSelector } from 'react-redux';
import { approveSimulationRequest } from '@/api/redux/services/ExpertService';
import { GetAllCategoriesNames } from '@/api/redux/services/CategoriesService';
import { useLocalSearchParams } from 'expo-router';
import { cancelOrderedSimulation } from '@/api/redux/services/OrderedSimulationsService';

const CollapsibleItem = ({ item, pendingSimulations, expertId, token, onActionResult }: any) => {
    const [expanded, setExpanded] = useState(false);
    const [actionMessage, setActionMessage] = useState<string | null>(null);
    const [actionColor, setActionColor] = useState<string>('green');
    const toggleExpand = () => setExpanded(!expanded);

    const handleAcceptDecline = async (value: string, itemId: string, expertId: string, token: string) => {
        try {
            if (value === "approve") {
                if (!token) throw new Error('Missing token');
                const res = await approveSimulationRequest(itemId, expertId, token);
                setActionMessage('Simulation approved successfully!');
                setActionColor('green');
                if (onActionResult) onActionResult(itemId, 'approved');
            } else if (value === "decline") {
                if (!token) throw new Error('Missing token');
                await cancelOrderedSimulation(itemId, expertId, token);
                setActionMessage('Simulation canceled successfully!');
                setActionColor('red');
                if (onActionResult) onActionResult(itemId, 'canceled');
            } else {
                setActionMessage('Decline not implemented.');
                setActionColor('orange');
            }
        } catch (err: any) {
            setActionMessage('Error: ' + (err?.message || 'Failed to approve/cancel simulation'));
            setActionColor('red');
        }
    };

    return (
        <View style={styles.card}>
            <TouchableOpacity onPress={toggleExpand} style={styles.cardHeader}>
                {!pendingSimulations ? (
                    <View style={styles.categoryRow}>
                        <Text style={styles.categoryText}>{item.category}</Text>
                        <Text> {item.simulations?.length || 1} Simulations </Text>
                    </View>
                ) : (
                    <Text style={styles.dateText}>
                        {item.date ? format(new Date(item.date), 'MMMM dd, yyyy') : ''}
                    </Text>
                )}
                <Icon name={expanded ? 'chevron-up' : 'chevron-down'} type='feather' color={expanded ? "#ffffff" : "#f0f8ff"} />
            </TouchableOpacity>

            {expanded && (
                <>
                    {/* היסטוריה */}
                    {!pendingSimulations &&
                        <View style={styles.cardBody}>
                            <View style={styles.appointmentItem}>
                                <Text style={styles.appointmentTime}>Date: {item.date} </Text>
                                <Text style={styles.appointmentTime}>Time Slot: {item.startTime} - {item.endTime} </Text>
                                <Text style={styles.appointmentTime}>Duration: {item.duration} </Text>
                                <Text style={styles.appointmentTime}>Client Name: {item.userId} </Text>
                                <Text style={styles.appointmentTime}>Comment: {item.comment} </Text>
                                <Text style={styles.appointmentTime}>Status: {item.status} </Text>
                                <Text style={styles.appointmentTime}>Earnings: {item.earnings} </Text>
                            </View>
                        </View>
                    }
                    {/* אישור */}
                    {pendingSimulations &&
                        <View style={styles.cardBody}>
                            <View style={styles.appointmentItem}>
                                <Text style={styles.appointmentTime}>Time Slot: {item.startTime}-{item.endTime}</Text>
                                <Text style={styles.appointmentTime}>Duration: {item.duration} min</Text>
                                <Text style={styles.appointmentTime}>Profession: {item.category}</Text>
                                <Text style={styles.appointmentTime}>Client Name: {item.userId}</Text>
                                <Text style={styles.appointmentTime}>Status: {item.status}</Text>
                                <View style={styles.buttonContainer}>
                                    <TouchableOpacity
                                        style={[styles.button, styles.acceptButton]}
                                        onPress={() => handleAcceptDecline("approve", item._id, expertId, token)}
                                    >
                                        <Text style={styles.buttonText}>Accept</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.button, styles.declineButton]}
                                        onPress={() => handleAcceptDecline("decline", item._id, expertId, token)}
                                    >
                                        <Text style={styles.buttonText}>Decline</Text>
                                    </TouchableOpacity>
                                </View>
                                {actionMessage && (
                                    <Text style={{ color: actionColor, marginTop: 10, fontWeight: 'bold' }}>{actionMessage}</Text>
                                )}
                            </View>
                        </View>
                    }
                </>
            )}
        </View>
    );
};

const ExpertAppointmentsHistory = () => {
    const dispatch = useReduxDispatch();
    const currentUser = useSelector((state: RootState) => state.user.currentUser);
    const token = useSelector((state: RootState) => state.user.token);
    const [fetchError, setFetchError] = useState(false);
    const [removedIds, setRemovedIds] = useState<string[]>([]);
    const params = useLocalSearchParams();
    const pendingSimulations = params.pendingSimulations === 'true';
    const allSimulations = useSelector((state: RootState) => state.orderedSimulations.orderedSimulations || []);
    const expertId = currentUser?._id;
    const [categories, setCategories] = useState<any[]>([]);

    useEffect(() => {
        if (expertId) {
            dispatch(saveSimulationsForApprovalToLocalStorage(expertId));
        }
        // שליפת קטגוריות מהשרת
        const fetchCategories = async () => {
            const cats = await GetAllCategoriesNames();
            setCategories(cats || []);
        };
        fetchCategories();
    }, [expertId]);

    const getCategoryName = (categoryId: string) => {
        const cat = categories.find((c: any) => c._id === categoryId);
        return cat ? cat.name : categoryId;
    };

    const groupedSimulations = useMemo(() => {
        const groups: { [simId: string]: any[] } = {};
        allSimulations.forEach(sim => {
            const simId = sim.simulation?.simulationId || 'unknown';
            if (!groups[simId]) groups[simId] = [];
            groups[simId].push(sim);
        });
        return Object.entries(groups).map(([simId, sims]) => ({ simId, simulations: sims }));
    }, [allSimulations]);

    const [expandedSimId, setExpandedSimId] = useState<string | null>(null);

    return (
        <View style={styles.container}>
            {pendingSimulations ? <Text style={styles.headerText}>Simulations Waiting For Your Approval:</Text> : <Text style={styles.headerText}>Expert Simulations History:</Text>}
            {fetchError && (
                <Text style={{ color: 'red', fontWeight: 'bold' }}>
                    Failed to load simulations. Please try again later.
                </Text>
            )}
            {groupedSimulations.length === 0 && (
                <Text style={styles.noSimulationsText}>{pendingSimulations ? 'No pending simulations found.' : 'No simulations in history.'}</Text>
            )}
            <FlatList
                data={groupedSimulations}
                renderItem={({ item }) => {
                    const firstSim = item.simulations[0];
                    const simObj = firstSim.simulation;
                    const categoryName = getCategoryName(firstSim.categoryId);
                    const avgRate = simObj?.avgRate || 0;
                    return (
                        <View style={styles.card}>
                            <TouchableOpacity style={styles.cardHeader} onPress={() => setExpandedSimId(expandedSimId === item.simId ? null : item.simId)}>
                                <Text style={styles.categoryText}>{categoryName}</Text>
                                <View style={styles.ratingWrapper}>
                                    <Rating
                                        type='star'
                                        ratingCount={5}
                                        startingValue={avgRate}
                                        readonly
                                        imageSize={20}
                                        tintColor='#f00'
                                    />
                                </View>
                                <Text> {item.simulations.length} Simulations </Text>
                                <Icon name={expandedSimId === item.simId ? 'chevron-up' : 'chevron-down'} type='feather' color={expandedSimId === item.simId ? "#ffffff" : "#f0f8ff"} />
                            </TouchableOpacity>
                            {expandedSimId === item.simId && (
                                <View style={styles.cardBody}>
                                    {item.simulations.map((sim, idx) => (
                                        <View key={sim._id || idx} style={styles.appointmentItem}>
                                            <Text style={styles.appointmentTime}>Date: {sim.date} </Text>
                                            <Text style={styles.appointmentTime}>Time Slot: {sim.startTime} - {sim.endTime} </Text>
                                            <Text style={styles.appointmentTime}>Duration: {sim.duration} </Text>
                                            <Text style={styles.appointmentTime}>Client ID: {sim.userId} </Text>
                                            <Text style={styles.appointmentTime}>Comment: {sim.comment} </Text>
                                            <Text style={styles.appointmentTime}>Status: {sim.status} </Text>
                                            {sim._id && expertId && token && (
                                                <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                                                    <TouchableOpacity
                                                        style={[styles.button, styles.acceptButton, { alignSelf: 'flex-start' }]}
                                                        onPress={async () => {
                                                            try {
                                                                console.log('approveSimulationRequest', { simId: sim._id, expertId, token });
                                                                await approveSimulationRequest(sim._id, expertId, token);
                                                                alert('Simulation approved successfully!');
                                                            } catch (err) {
                                                                alert('Failed to approve simulation.');
                                                            }
                                                        }}
                                                    >
                                                        <Text style={styles.buttonText}>Approve</Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity
                                                        style={[styles.button, styles.declineButton, { alignSelf: 'flex-start' }]}
                                                        onPress={async () => {
                                                            try {
                                                                console.log('cancelOrderedSimulation', { simId: sim._id, expertId, token });
                                                                await cancelOrderedSimulation(sim._id, expertId, token);
                                                                alert('Simulation canceled successfully!');
                                                            } catch (err) {
                                                                alert('Failed to cancel simulation.');
                                                            }
                                                        }}
                                                    >
                                                        <Text style={styles.buttonText}>Cancel</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            )}
                                            <Divider style={styles.divider} />
                                        </View>
                                    ))}
                                </View>
                            )}
                        </View>
                    );
                }}
                keyExtractor={item => item.simId}
            />
        </View>
    );
};
export default ExpertAppointmentsHistory;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 15,
    },
    headerText: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
    },
    card: {
        marginBottom: 15,
        borderRadius: 8,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 20,
        backgroundColor: '#f00',
        borderRadius: 20,
    },
    dateText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    cardBody: {
        padding: 20,
    },
    appointmentItem: {
        marginBottom: 15,
    },
    appointmentTime: {
        fontSize: 14,
        fontWeight: 'normal',
        color: '#555',
    },
    divider: {
        backgroundColor: '#f00',
        marginVertical: 10,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 10,
    },

    button: {
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 20,
    },

    acceptButton: {
        backgroundColor: '#4CAF50', // green
    },

    declineButton: {
        backgroundColor: '#f00', // red
    },

    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },

    categoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8, 
        backgroundColor: '#f00',
    },
    categoryText: {
        fontSize: 16,
        color: '#fff',
        marginRight: 8,
    },

    ratingWrapper: {
        backgroundColor: '#f00',
        borderRadius: 10,
        padding: 6,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'flex-start',
    },
    noSimulationsText: {
        fontSize: 16,
        fontStyle: 'italic',
        color: '#f00',
        textAlign: 'center',
        marginTop: 10,
    },

});
