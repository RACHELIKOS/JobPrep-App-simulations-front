import React, { useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Image } from "react-native";
import { RootState, useReduxDispatch } from "@/api/store";
import { useSelector } from "react-redux";
import Svg, { Circle, Text as SvgText } from "react-native-svg";
import { logInUser } from "@/api/redux/thunks/userThunk";
import { loadAdminDashboardFromLocalStorage } from "@/api/redux/thunks/adminThunk";
import { MaterialIcons, FontAwesome5 } from "@expo/vector-icons";

const AdminDashboard = () => {
    const dispatch = useReduxDispatch();
    const currentUser = useSelector((state: RootState) => state.user?.currentUser);
    const adminDashboard = useSelector(
        (state: RootState) => state.admin?.adminSliceState?.dashboard
    );
    const currentUserData = useSelector((state: RootState) => state.user.currentUser);


    const rating = adminDashboard?.successRate ?? 0;
    const radius = 30;
    const strokeWidth = 6;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - rating * circumference;

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {/* <View>
                <Text>{currentUserData?.}</Text>
            </View> */}
            <View style={styles.banner}>
                <Text style={styles.bannerTextTop}>Track</Text>
                <Text style={styles.bannerTextMain}>Your Stats</Text>
            </View>

            <Text style={styles.sectionTitle}>Dashboard Summary</Text>

            <View style={styles.cardGrid}>
                <View style={styles.card}>
                    <MaterialIcons name="play-circle-outline" size={28} color="#fff" />
                    <Text style={styles.cardValue}>{adminDashboard?.totalSimulations}</Text>
                    <Text style={styles.cardLabel}>Simulations</Text>
                </View>

                <View style={styles.cardWhite}>
                    <FontAwesome5 name="users" size={28} color='#f00' />
                    {/* <Text style={styles.cardValueColored}>{adminDashboard?.activeUser.length}</Text> */}
                    <Text style={styles.cardLabelDark}>Active Users</Text>
                    <Text style={styles.cardValueColored}>3</Text>
                </View>

                <View style={styles.cardWhite}>
                    <Svg width="80" height="80">
                        <Circle
                            cx="40"
                            cy="40"
                            r={radius}
                            stroke="#e6e6e6"
                            strokeWidth={strokeWidth}
                            fill="none"
                        />
                        <Circle
                            cx="40"
                            cy="40"
                            r={radius}
                            stroke='#f00'
                            strokeWidth={strokeWidth}
                            fill="none"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            rotation="-90"
                            origin="40,40"
                        />
                        <SvgText
                            x="35"
                            y="40"
                            textAnchor="middle"
                            alignmentBaseline="middle"
                            fontSize="16"
                            fontWeight="bold"
                            fill='#f44336'
                        >
                            {rating}%
                        </SvgText>
                    </Svg>
                    <Text style={styles.cardLabelDark}>Success Rate</Text>
                </View>

                <View style={styles.card}>
                    <FontAwesome5 name="medal" size={28} color="#fff" />
                    <Text style={styles.cardValue}>{adminDashboard?.avgRating}</Text>
                    <Text style={styles.cardLabel}>Average Rating</Text>
                </View>



            </View>
        </ScrollView>
    );
};

export default AdminDashboard;

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: "#f6f8fa",
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    welcomeText: {
        fontSize: 16,
        color: "#555",
    },
    userName: {
        fontSize: 20,
        fontWeight: "bold",
    },
    profileImage: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
    },
    banner: {
        backgroundColor: '#f00',
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        alignItems: "flex-start",
    },
    bannerTextTop: {
        color: "#fff",
        fontSize: 16,
    },
    bannerTextMain: {
        color: "#fff",
        fontSize: 28,
        fontWeight: "bold",
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "600",
        marginBottom: 16,
    },
    cardGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        rowGap: 16,
    },
    card: {
        backgroundColor: '#f00',
        borderRadius: 16,
        padding: 16,
        width: "48%",
        alignItems: "center",
        minHeight: 140,
    },
    cardWhite: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        width: "48%",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 8,
        elevation: 3,
        minHeight: 140,
    },
    cardValue: {
        fontSize: 24,
        color: "#fff",
        fontWeight: "bold",
        marginVertical: 4,
    },
    cardValueColored: {
        fontSize: 24,
        color: '#f00',
        fontWeight: "bold",
        marginVertical: 4,
    },
    cardLabel: {
        fontSize: 14,
        color: "#fff",
    },
    cardLabelDark: {
        fontSize: 14,
        color: "#333",
    },
});
