import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Dimensions, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';

import { add } from "../../api/redux/services/ExpertRatingServer";
// import { add as addToSlice } from "../../api/redux/slices/RatingSlice";
import { Rating } from '../models/RatingsModel'; // ייבוא המודל
import { RootState } from "@/api/store";

const { width, height } = Dimensions.get('window');

const ExpertRating: React.FC = () => {
    const [rating, setRating] = useState<number>(0);
    const [reviewText, setReviewText] = useState<string>('');
    const [message, setMessage] = useState<string>('');
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false);  // מצב של שליחה
    const simulationId = '6845945b6000ade306ee7b95' // צריך לעדכן
    const dispatch = useDispatch();
    const token = useSelector((state: RootState) => state.user?.token);


    const handleRating = (value: number) => {
        setRating(value)
        setMessage('')
    };

    const handleSubmit = async () => {
        if (!token) {
            Alert.alert("שגיאה", "טוקן אימות חסר. אנא התחבר מחדש.");
            return;
        }
        try {
            if (rating === 0) {
                setMessage('You must choose a rating between 1 and 5 stars');
            } else {
                const newRating: Rating = {
                    simulationId,
                    rating,
                    fidbek: reviewText,
                };

                const response = await add(newRating, token);

                if (response.status === 200) {
                    setMessage(`rating sent successfuly! ${rating} stars`);
                    setIsSubmitted(true);
                    console.log('newRating', newRating);
                    // dispatch(addToSlice(newRating));
                    setRating(0);
                    setReviewText('');
                } else {
                    const errorMessage = response.data?.message || 'אירעה שגיאה בלתי צפויה בעת שליחת הדירוג. אנא נסה שוב.';
                    setMessage(`sending failed: ${errorMessage}`);
                    Alert.alert("שגיאה בשליחה", errorMessage);
                }
            }
        } catch (error: any) {
            console.error('שגיאה בשליחת הדירוג:', error);
            const userErrorMessage = error.response?.data?.message || 'אירעה שגיאה בעת שליחת הדירוג.';
            setMessage(`error: ${userErrorMessage}`);
            Alert.alert('שגיאה', userErrorMessage);
        }
    }

    return (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.container}>
                <Text style={styles.title}>Rate the expert</Text>
                <View style={styles.starsContainer}>
                    {[1, 2, 3, 4, 5].map((value) => (
                        <Pressable
                            key={value}
                            onPress={() => handleRating(value)}
                            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                        >
                            <Ionicons
                                name={value <= rating ? 'star' : 'star-outline'}
                                size={width * 0.13}
                                color={value <= rating ? '#FFD700' : '#bbb'} // החזרת צבע הכוכבים לצהוב
                                style={styles.starIcon}
                            />
                        </Pressable>
                    ))}
                </View>

                <TextInput
                    style={styles.input}
                    placeholder=" 💬  Share your thoughts here..."
                    value={reviewText}
                    onChangeText={setReviewText}
                    multiline
                    placeholderTextColor="#888"  // צבע טקסט ה-placeholder
                />
                <View style={styles.messageContainer}>
                    <Text style={[
                        styles.message, 
                        !message && styles.placeholderMessage,
                        message?.includes('בהצלחה') && styles.successMessage
                    ]}>
                        {message || ' '}
                    </Text>
                </View>
                <Pressable
                    style={({ pressed }) => [
                        styles.submitButton,
                        { opacity: pressed ? 0.8 : 1, backgroundColor: isSubmitted ? '#ccc' : '#f44336' }, // disable button after submit
                    ]}
                    onPress={isSubmitted ? undefined : handleSubmit}  // לא אפשרי ללחוץ אחרי שליחה
                    disabled={isSubmitted}  // חוסם לחיצה על כפתור השליחה אחרי שליחה
                >
                    <Text style={styles.submitButtonText}>Submit Rating</Text>
                </Pressable>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        paddingVertical: height * 0.06,
        paddingHorizontal: width * 0.06,
    },
    container: {
        width: '100%',
        paddingBottom: height * 0.07,
        justifyContent: 'flex-start',
        alignItems: 'center',
        marginTop: height * 0.04,
    },
    title: {
        fontSize: width * 0.09,
        fontWeight: 'bold',
        marginBottom: 30,
        color: '#333', // שינוי מ-#222 לצבע הכותרות בדף ההרשמה
        textAlign: 'center',
        letterSpacing: 0.5,
    },
    starsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 35,
    },
    starIcon: {
        marginHorizontal: width * 0.02,
        color: '#FFD700', // החזרת צבע הכוכבים לצהוב
    },
    input: {
        borderWidth: 1.5,
        borderColor: '#eee', // שינוי מ-#ccc להתאמה לשדות הקלט בדף ההרשמה
        borderRadius: 12, // שינוי ל-12 להתאמה לשדות אחרים
        padding: width * 0.05,
        width: '100%',
        textAlignVertical: 'top',
        marginBottom: 5,
        marginTop: 10,
        height: height * 0.25,
        fontSize: width * 0.06,
        writingDirection: 'ltr',
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        color: '#333',
    },
    submitButton: {
        backgroundColor: '#f44336', // שינוי לאדום של דף ההרשמה
        paddingVertical: height * 0.022,
        paddingHorizontal: width * 0.1,
        width: '90%',
        borderRadius: 0,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        marginTop: 30,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: width * 0.06,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    messageContainer: {
        width: '100%',
        minHeight: 60,
        marginVertical: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    message: {
        padding: width * 0.03,
        fontSize: width * 0.04,
        textAlign: 'center',
        width: '100%',
        backgroundColor: '#fff3f3',
        borderRadius: 8,
        overflow: 'hidden',
        color: '#f44336',
    },
    placeholderMessage: {
        backgroundColor: 'transparent',
    },
    successMessage: {
        backgroundColor: '#e8f5e9',
        color: '#2e7d32',
    },
});

export default ExpertRating;
