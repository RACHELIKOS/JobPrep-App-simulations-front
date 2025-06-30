import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TextStyle, TouchableOpacity } from 'react-native';
import { OrderedSimulation } from '@/types/orderedSimulationType';
import { useNavigation, useRouter } from 'expo-router';
import { fetchAllCategories, getCategoryNameFromListById } from '@/api/redux/services/CategoryServer';
import { GetExpertNameById } from '@/api/redux/services/ExpertService';
import { Ionicons } from '@expo/vector-icons';
import { GetOrderedSimulationsByUsertId } from '@/api/redux/services/OrderedSimulationsService';
import { useSelector } from 'react-redux';

const appColors = {
    // Changed from orange to the specified red: #f00
    primaryRed: '#f00',
    darkRed: '#d00', // A slightly darker shade of the primary red
    white: '#FFFFFF',
    lightBackground: '#F8F9FA',
    cardBackground: '#FFFFFF',
    textPrimary: '#212529',
    textSecondary: '#495057',
    borderGrey: '#E9ECEF',
    successGreen: '#4CAF50',
    pendingBlue: '#2196F3',
    cancelledRed: '#F44336', // Keeping a distinct red for 'cancelled' status if needed, or can use primaryRed
    offWhite: '#FDFDFD',
};

const SimulationHistoryScreen = () => {
    const navigation = useNavigation();
    const router = useRouter();
    const [simulations, setSimulations] = useState<OrderedSimulation[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [expertNames, setExpertNames] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedCard, setExpandedCard] = useState<string | null>(null);
    const currentUser = useSelector((state: any) => state.user?.currentUser);
    const userId = currentUser?._id;
    const token = currentUser?.token || useSelector((state: any) => state.user?.token);

    useEffect(() => {
        if (!userId || typeof userId !== 'string') return;
        setLoading(true);
        setError(null);
        const fetchData = async () => {
            try {
                const [simResponse, catData] = await Promise.all([
                    GetOrderedSimulationsByUsertId(userId, token),
                    fetchAllCategories()
                ]);

                const simArr: OrderedSimulation[] = Array.isArray((simResponse as any)?.simulationHistory)
                    ? (simResponse as any).simulationHistory
                    : Array.isArray(simResponse)
                        ? simResponse
                        : [];

                simArr.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

                setSimulations(simArr);
                setCategories(catData || []);

                const uniqueExpertIds = Array.from(new Set(simArr.map((s: OrderedSimulation) => s.expertId).filter(Boolean)));
                const expertNamePromises = uniqueExpertIds.map(async (eid: string) => {
                    const res = await GetExpertNameById(eid);
                    return [eid, res?.name || 'Unknown Expert'];
                });
                const expertNameResults = await Promise.all(expertNamePromises);
                setExpertNames(Object.fromEntries(expertNameResults));

            } catch (err) {
                console.error("Error fetching simulation data:", err);
                setError('Failed to load simulation history. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [userId, token]);

    const getStatusStyle = (status: string): TextStyle => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return { color: appColors.successGreen, fontWeight: 'bold' };
            case 'pending':
                return { color: appColors.pendingBlue, fontWeight: 'bold' };
            case 'cancelled':
                return { color: appColors.cancelledRed, fontWeight: 'bold' };
            default:
                return { color: appColors.textSecondary };
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={appColors.primaryRed} />
                <Text style={styles.loadingText}>Loading simulation history...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Error: {error}</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.scrollView}>
            <View style={styles.headerContainer}>
                <Text style={styles.headerTitle}>Simulation History</Text>
            </View>

            {simulations.length === 0 ? (
                <View style={styles.noSimulationsContainer}>
                    <Text style={styles.noSimulationsText}>No simulations found for this user.</Text>
                    <Text style={styles.noSimulationsSubText}>
                        When you book a simulation, it will appear here.
                    </Text>
                </View>
            ) : (
                <View style={styles.simulationsList}>
                    {simulations.map((sim, index) => {
                        const categoryName = getCategoryNameFromListById(categories, sim.categoryId);
                        const expertName = expertNames[sim.expertId] || 'Unknown Expert';
                        const dateObj = new Date(sim.date);
                        const dateStr = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
                        const timeStr = sim.startTime || dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
                        const duration = (sim as any).duratoin !== undefined ? (sim as any).duratoin : (sim as any).duration;
                        const simulationId = sim._id || `${sim.expertId}-${sim.date}-${sim.startTime}`;
                        const isExpanded = expandedCard === simulationId;
                        return (
                            <View
                                key={simulationId}
                                style={styles.simulationCard}
                            >
                                <Text style={styles.cardTitle}>{categoryName || 'General'}</Text>
                                <View style={styles.infoRow}>
                                    <Text style={styles.label}>Expert:</Text>
                                    <Text style={styles.value}>{expertName}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.label}>Date & Time:</Text>
                                    <Text style={styles.value}>{dateStr} at {timeStr}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.label}>Duration:</Text>
                                    <Text style={styles.value}>{duration !== undefined ? duration : 'N/A'} min</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.label}>Status:</Text>
                                    <Text style={[styles.value, getStatusStyle(sim.status)]}>
                                        {sim.status}
                                    </Text>
                                </View>
                                {/* Expand Button with Arrow */}
                                <TouchableOpacity
                                    style={styles.expandButton}
                                    onPress={() => setExpandedCard(isExpanded ? null : simulationId)}
                                >
                                    <Text style={styles.expandButtonText}>Additional Actions</Text>
                                    <Ionicons
                                        name={isExpanded ? 'chevron-up-outline' : 'chevron-down-outline'}
                                        size={20}
                                        color={appColors.primaryRed}
                                        style={styles.expandIcon}
                                    />
                                </TouchableOpacity>
                                {isExpanded && (
                                    <View style={styles.expandedContent}>
                                        {/* Action buttons based on status */}
                                        {sim.status?.toLowerCase() === 'completed' && (
                                            <TouchableOpacity
                                                style={styles.actionButton}
                                                onPress={() => router.push({ pathname: '/screens/ReportIssueScreen', params: { simulationId } })}>
                                                <Ionicons name="flag-outline" size={20} color={appColors.primaryRed} style={styles.actionIcon} />
                                                <Text style={styles.actionButtonText}>Report</Text>
                                            </TouchableOpacity>
                                        )}
                                        {sim.status?.toLowerCase() === 'scheduled' && (
                                            <TouchableOpacity
                                                style={styles.actionButton}
                                                onPress={() => router.push({ pathname: '/screens/ChatScreen', params: { simulationId } })}>
                                                <Ionicons name="chatbubble-ellipses-outline" size={20} color={appColors.primaryRed} style={styles.actionIcon} />
                                                <Text style={styles.actionButtonText}>Chat</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                )}
                            </View>
                        );
                    })}
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
        backgroundColor: appColors.lightBackground,
    },
    headerContainer: {
        paddingVertical: 20,
        paddingHorizontal: 15,
        backgroundColor: appColors.white,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 3,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: appColors.textPrimary,
        textAlign: 'center',
        borderBottomWidth: 2,
        borderBottomColor: appColors.primaryRed, 
        paddingBottom: 10,
        marginHorizontal: 20,
    },

    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: appColors.lightBackground,
    },
    loadingText: {
        marginTop: 15,
        fontSize: 18,
        color: appColors.textSecondary,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: appColors.lightBackground,
    },
    errorText: {
        color: '#DC3545',
        fontSize: 18,
        textAlign: 'center',
        marginTop: 40,
        fontWeight: '500',
    },

    noSimulationsContainer: {
        backgroundColor: appColors.white,
        padding: 30,
        borderRadius: 15,
        marginHorizontal: 20,
        marginTop: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.07,
        shadowRadius: 7,
        elevation: 4,
        alignItems: 'center',
    },
    noSimulationsText: {
        fontSize: 22,
        fontWeight: '600',
        color: appColors.primaryRed, 
        textAlign: 'center',
        marginBottom: 10,
    },
    noSimulationsSubText: {
        fontSize: 16,
        color: appColors.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
    },

    simulationsList: {
        paddingHorizontal: 10,
        paddingTop: 10,
    },
    simulationCard: {
        backgroundColor: appColors.cardBackground,
        padding: 20,
        borderRadius: 15,
        marginHorizontal: 10,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.07,
        shadowRadius: 7,
        elevation: 4,
    },
    cardTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: appColors.primaryRed,
        marginBottom: 15,
        textAlign: 'center',
        borderBottomWidth: 1,
        borderBottomColor: appColors.borderGrey,
        paddingBottom: 10,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        paddingVertical: 2,
    },
    label: {
        fontWeight: '600',
        color: appColors.textPrimary,
        fontSize: 16,
    },
    value: {
        color: appColors.textSecondary,
        fontSize: 16,
        textAlign: 'right',
        flexShrink: 1,
    },

    expandButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 15,
        paddingVertical: 10,
        backgroundColor: appColors.offWhite,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: appColors.borderGrey,
    },
    expandButtonText: {
        color: appColors.primaryRed,
        fontSize: 16,
        fontWeight: '600',
        marginRight: 5,
    },
    expandIcon: {
    },
    expandedContent: {
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: appColors.borderGrey,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: appColors.white,
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 18,
        marginTop: 10,
        marginBottom: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
        elevation: 2,
        minWidth: 120,
    },
    actionButtonText: {
        color: appColors.primaryRed, 
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 8,
    },
    actionIcon: {
    },
});

export default SimulationHistoryScreen;