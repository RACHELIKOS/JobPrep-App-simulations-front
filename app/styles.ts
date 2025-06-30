// styles.ts
import { Dimensions, StyleSheet } from 'react-native';

const { width, height } = Dimensions.get('window');

export const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: height * 0.02,
        backgroundColor: '#f5f5f5', // רווחים למעלה ולמטה
    },
    container: {
        width: width * 0.8,  // שיפור רוחב
        padding: width * 0.03,
        borderRadius: 15,
        minHeight: height * 0.55,  // גובה קבוע
        justifyContent: 'center',  // למרכז את התוכן
        alignItems: 'center',  // למרכז את התוכן
    },
    title: {
        fontSize: width * 0.035,
        fontWeight: 'bold',
        marginBottom: 25,
        color: '#444',
        textAlign: 'center',
    },
    starsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 15,
    },
    starIcon: {
        marginHorizontal: width * 0.01,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 10,
        padding: width * 0.015,
        width: '80%',
        textAlignVertical: 'top',
        marginBottom: 15,
        marginTop: 15,
        height: height * 0.20,
        fontSize: width * 0.02,
        writingDirection: 'rtl',
        textAlign: 'right', // מיישר את הטקסט בתיבת הטקסט לימין
    },
    submitButton: {
        backgroundColor: '#4CAF50',
        paddingVertical: height * 0.01,
        width: '40%',  // עיצוב כפתור בגודל יותר קטן
        borderRadius: 10,
        alignItems: 'center',
    },
    submitButtonText: {
        color: '#fff',
        fontSize: width * 0.02,  // גודל טקסט קטן יותר
        fontWeight: 'bold',
    },
    message: {
        marginTop: 7.5,
        padding: width * 0.01,
        color: '#FF5555',
        fontSize: width * 0.02,
        textAlign: 'center',
        marginBottom: 7.5,
        width: '70%',  // עיצוב כפתור בגודל יותר קטן
        borderWidth: 0,
    },
});
