import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

export const AccountDeletedScreen = () => {
    return (
        <View style={styles.container}>
            <View style={styles.iconWrapper}>
                <Svg width={100} height={100} viewBox="0 0 100 100">
                    <Circle cx="50" cy="50" r="48" stroke="#4CAF50" strokeWidth="4" fill="none" />
                    <Path
                        d="M30 50 L45 65 L70 35"
                        stroke="#4CAF50"
                        strokeWidth="6"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </Svg>
            </View>

            <Text style={styles.text}>
                Your account deletion request has been submitted and will be proceeded within a few working days.
            </Text>

            <Text style={styles.text}>
                You will be informed as soon as the process is completed. If you change your mind, you can always come back and open a new account with us
            </Text>

            <TouchableOpacity style={styles.button} onPress={() => { }}>
                <Text style={styles.buttonText}>OK</Text>
            </TouchableOpacity>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingHorizontal: 24,
        paddingVertical: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: -100, // ⬅️ shifts everything upward
    },
    iconWrapper: {
        marginBottom: 40,
    },
    text: {
        fontSize: 16,
        color: '#333',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 24,
    },
    button: {
        backgroundColor: '#000',
        borderRadius: 4,
        paddingVertical: 14,
        paddingHorizontal: 40,
        marginTop: 10,
        alignSelf: 'stretch',
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
