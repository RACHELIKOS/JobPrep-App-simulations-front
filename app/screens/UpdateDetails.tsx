
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useSelector, useDispatch } from 'react-redux';

import { updateProfile } from '../../api/redux/services/UpdateDetailsServer';
import { RootState, AppDispatch } from "@/api/store";
import { fetchAllCategories, Category } from '../../api/redux/services/CategoryServer';
import { validateEmail, validatePhoneNumber } from "../../types/navigation"
import { logInUser } from '@/api/redux/thunks/userThunk';



const EditProfileScreen: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isExpanded, setIsExpanded] = useState(false);
    const currentUser = useSelector((state: RootState) => state.user?.currentUser);
    const token = useSelector((state: RootState) => state.user?.token);
    const userId = currentUser?._id;
    const role = currentUser?.role;
    const dispatch = useDispatch<AppDispatch>();
    const validationSchema = Yup.object().shape({
        email: Yup.string()
            .email('כתובת אימייל לא תקינה')
            .required('שדה חובה'),
        ...(role === 'expert' ? {
            firstName: Yup.string().required('שדה חובה'),
            lastName: Yup.string().required('שדה חובה'),
            profession: Yup.array().min(1, 'יש לבחור לפחות תחום אחד'),
            yearsOfExperience: Yup.number().min(0, 'ערך לא תקין')
        } : {
            userName: Yup.string().required('שדה חובה'),
            phone: Yup.string().required('שדה חובה')
        })
    });
    // useEffect(() => {
    //     const loadCategories = async () => {
    //         try {
    //             const response = await fetchAllCategories();
    //             setCategories(response.data.categories);
    //         } catch (error) {
    //             console.error("Failed to load categories:", error);
    //             Alert.alert("Error", "Failed to load categories");
    //         }
    //     };

    //     loadCategories();
    // }, []);

    useEffect(() => {
        const loadCategories = async () => {
            if (role === 'expert') {
                try {
                    const categoriesData = await fetchAllCategories();
                    // בדיקה שהתקבל מערך
                    if (Array.isArray(categoriesData)) {
                        setCategories(categoriesData);
                    } else {
                        throw new Error('Invalid categories data');
                    }
                } catch (error: any) {
                    console.error('Error loading categories:', error);
                    setCategories([]); // איפוס הקטגוריות במקרה של שגיאה
                } finally {
                }
            }
        };

        loadCategories();
    }, []);
    // הגדרת ערכי ברירת מחדל לפי סוג המשתמש
    const initialFormValues: any = role === 'expert'
        ? {
            email: currentUser?.email || '',
            firstName: currentUser?.firstName || '',
            lastName: currentUser?.lastName || '',
            linkedinUrl: currentUser?.linkedinUrl || '',
            profession: currentUser?.professionalFields || [],
            profilPicture: currentUser?.profilPicture || '',
            yearsOfExperience: currentUser?.yearsOfExperience?.toString() || ''
        }
        : role === 'user' || role === 'admin' ? {
            email: currentUser?.email || '',
            userName: currentUser?.userName || '',
            phone: currentUser?.phone || currentUser?.phone_number || ''
        } : {};

    // const handleSubmit = async (values: typeof initialFormValues) => {
    //     setLoading(true);
    //     if (!token || !userId) {
    //         Alert.alert("שגיאה", "טוקן אימות חסר. אנא התחבר מחדש.");
    //         setLoading(false);
    //         return;
    //     }
    //     if (!values.email || !validateEmail(values.email)) {
    //         Alert.alert('שגיאת אימייל', 'אנא הזן כתובת אימייל תקינה');
    //         return;
    //     }
    //     if (role === 'user' && (!values.phone || !validatePhoneNumber(values.phone))) {
    //         Alert.alert('שגיאת טלפון', 'אנא הזן מספר טלפון תקין (10 ספרות)');
    //         return;
    //     } try {
    //         const dataToSend = {
    //             ...values,
    //             _id: userId,
    //             yearsOfExperience: Number(values.yearsOfExperience), // שליחת השדה הנכון לשרת
    //             role: role // הוסף את ה-role
    //         };
    //         console.log('נתונים שנשלחים לעדכון:', dataToSend);

    //         console.log(dataToSend);

    //         const response = await updateProfile(dataToSend, token);
    //         if (response.status === 200) {
    //             // dispatch(logInUser({ ...dataToSend, role }, token));
    //             dispatch(logInUser({
    //                 ...response.data,
    //                 professionalFields: response.data.profession, // המרה חזרה לשם הנכון בקליינט
    //                 // השתמש בנתונים שחזרו מהשרת
    //                 role
    //             }, token));
    //             console.log("response.data" + response.data);

    //             Alert.alert('הצלחה', 'הפרופיל עודכן בהצלחה!');

    //         } else {
    //             Alert.alert('שגיאה', 'עדכון הפרופיל נכשל');
    //         }
    //     } catch (error: any) {
    //         Alert.alert('שגיאה', error.response?.data?.message || 'עדכון הפרופיל נכשל');
    //         console.log('שגיאה', error.response || 'עדכון הפרופיל נכשל');
    //     } finally {
    //         setLoading(false);
    //     }
    // };
    const handleSubmit = async (values: typeof initialFormValues) => {
        setLoading(true);
        if (!token || !userId) {
            Alert.alert("שגיאה", "טוקן אימות חסר. אנא התחבר מחדש.");
            setLoading(false);
            return;
        }
        // בדיקת תקינות אימייל
        if (!values.email || !validateEmail(values.email)) {
            Alert.alert('שגיאת אימייל', 'אנא הזן כתובת אימייל תקינה');
            setLoading(false);
            return;
        }
        if (role === 'user') {
            if (!values.phone || !validatePhoneNumber(values.phone)) {
                Alert.alert('שגיאת טלפון', 'אנא הזן מספר טלפון תקין (10 ספרות)');
                setLoading(false);
                return;
            }
        }
        try {
            // התאמת השדות לפי המבנה בשרת
            const dataToSend = role === 'expert' ? {
                _id: userId,
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email,
                linkedinUrl: values.linkedinUrl,
                professionalFields: values.profession, // שים לב שבשרת זה profession ולא professionalFields
                profilPicture: values.profilPicture,
                yearsOfExperience: Number(values.yearsOfExperience)
            } : {
                _id: userId,
                userName: values.userName,
                email: values.email,
                phone: values.phone
            };

            const response = await updateProfile(dataToSend, token);
            if (response.status === 200) {
                const updatedUserData = {
                    ...response.data,
                    yearsOfExperience: Number(response.data.yearsOfExperience),
                    role
                };
                dispatch(logInUser(updatedUserData, token));
                console.log("response.data", response.data);
                Alert.alert('הצלחה', 'הפרופיל עודכן בהצלחה!');
            }
        } catch (error: any) {
            Alert.alert('שגיאה', error.response?.data?.message || 'עדכון הפרופיל נכשל');
            console.error('שגיאה בעדכון פרופיל:', error);
        } finally {
            setLoading(false);
        }
    };
    return (
        <ScrollView style={styles.scrollView}>
            <View style={styles.container}>
                <View style={styles.headerContainer}>
                    <Text style={styles.header}>עדכון פרופיל</Text>
                </View>

                <View style={styles.profileSection}>
                    <Formik
                        initialValues={initialFormValues}
                        validationSchema={validationSchema}
                        onSubmit={handleSubmit}
                        enableReinitialize
                    >
                        {({
                            handleChange,
                            handleBlur,
                            handleSubmit,
                            values,
                            errors,
                            touched,
                            resetForm,
                            setFieldValue
                        }) => (
                            <>
                                <TextInput
                                    style={styles.input}
                                    placeholder="אימייל"
                                    onChangeText={handleChange('email')}
                                    onBlur={handleBlur('email')}
                                    value={values.email}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                                {touched.email && errors.email && <Text style={styles.error}>{String(errors.email)}</Text>}

                                {role === 'expert' && (
                                    <>
                                        <TextInput
                                            style={styles.input}
                                            placeholder="שם פרטי"
                                            onChangeText={handleChange('firstName')}
                                            onBlur={handleBlur('firstName')}
                                            value={values.firstName}
                                        />
                                        {touched.firstName && errors.firstName && <Text style={styles.error}>{String(errors.firstName)}</Text>}

                                        <TextInput
                                            style={styles.input}
                                            placeholder="שם משפחה"
                                            onChangeText={handleChange('lastName')}
                                            onBlur={handleBlur('lastName')}
                                            value={values.lastName}
                                        />
                                        {touched.lastName && errors.lastName && <Text style={styles.error}>{String(errors.lastName)}</Text>}

                                        <TextInput
                                            style={styles.input}
                                            placeholder="קישור לינקדאין"
                                            onChangeText={handleChange('linkedinUrl')}
                                            onBlur={handleBlur('linkedinUrl')}
                                            value={values.linkedinUrl}
                                        />

                                        <Text style={styles.label}>תחומי מומחיות:</Text>
                                        <View style={styles.categoriesWrapper}>
                                            <TouchableOpacity
                                                style={styles.expandButton}
                                                onPress={() => setIsExpanded(!isExpanded)}
                                            >
                                                <Text style={styles.expandButtonText}>
                                                    תחומי מומחיות ({values.profession.length} נבחרו)
                                                </Text>
                                                <Text style={styles.arrowIcon}>{isExpanded ? '▼' : '▶'}</Text>
                                            </TouchableOpacity>

                                            {isExpanded && (
                                                <View style={styles.categoriesContainer}>
                                                    {categories.map((category) => (
                                                        <TouchableOpacity
                                                            key={category._id}
                                                            style={[
                                                                styles.categoryItem,
                                                                values.profession.includes(category._id) && styles.categorySelected
                                                            ]}
                                                            onPress={() => {
                                                                const updatedProfessions = values.profession.includes(category._id)
                                                                    ? values.profession.filter((id: string) => id !== category._id)
                                                                    : [...values.profession, category._id];
                                                                setFieldValue('profession', updatedProfessions);
                                                            }}
                                                        >
                                                            <Text style={[
                                                                styles.categoryText,
                                                                values.profession.includes(category._id) && styles.categoryTextSelected
                                                            ]}>
                                                                {category.name}
                                                            </Text>
                                                        </TouchableOpacity>
                                                    ))}
                                                    {categories.length === 0 && (
                                                        <Text style={styles.emptyText}>אין תחומי מומחיות זמינים</Text>
                                                    )}
                                                </View>
                                            )}
                                        </View>

                                        <TextInput
                                            style={styles.input}
                                            placeholder="קישור לתמונת פרופיל"
                                            onChangeText={handleChange('profilPicture')}
                                            onBlur={handleBlur('profilPicture')}
                                            value={values.profilPicture}
                                        />

                                        <TextInput
                                            style={styles.input}
                                            placeholder="שנות ניסיון"
                                            onChangeText={handleChange('yearsOfExperience')}
                                            onBlur={handleBlur('yearsOfExperience')}
                                            value={values.yearsOfExperience}
                                            keyboardType="numeric"
                                        />
                                    </>
                                )}

                                {(role === 'user' || role === 'admin') && (<>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="שם משתמש"
                                        onChangeText={handleChange('userName')}
                                        onBlur={handleBlur('userName')}
                                        value={values.userName}
                                    />
                                    {touched.userName && errors.userName && <Text style={styles.error}>{String(errors.userName)}</Text>}

                                    <TextInput
                                        style={styles.input}
                                        placeholder="טלפון"
                                        onChangeText={handleChange('phone')}
                                        onBlur={handleBlur('phone')}
                                        value={values.phone}
                                        keyboardType="phone-pad"
                                    />
                                    {touched.phone && errors.phone && <Text style={styles.error}>{String(errors.phone)}</Text>}
                                </>
                                )}

                                <View style={styles.buttonContainer}>
                                    <View style={styles.buttonRow}>
                                        <TouchableOpacity
                                            style={[styles.button, styles.saveButton]}
                                            onPress={() => handleSubmit(values)}
                                            disabled={loading}
                                        >
                                            <Text style={styles.saveButtonText}>
                                                {loading ? "שומר..." : "שמור"}
                                            </Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[styles.button, styles.cancelButton]}
                                            onPress={() => { resetForm(); Alert.alert('שינויים בוטלו'); }}
                                        >
                                            <Text style={styles.cancelButtonText}>ביטול</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </>
                        )}
                    </Formik>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        paddingHorizontal: 15,
        paddingTop: 15,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    header: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    profileSection: {
        marginTop: 10,
        marginBottom: 20,
        alignItems: 'center',
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        fontSize: 16,
        width: '100%',
        textAlign: 'right',
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 8,
        textAlign: 'right',
    },
    error: {
        color: '#f44336',
        fontSize: 14,
        marginBottom: 8,
        textAlign: 'right',
    },
    categoriesWrapper: {
        width: '100%',
        marginBottom: 15,
        backgroundColor: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#eee',
    },
    expandButton: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        backgroundColor: '#f8f9fa',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    expandButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        textAlign: 'right',
    },
    arrowIcon: {
        fontSize: 16,
        color: '#666',
    },
    categoriesContainer: {
        width: '100%',
        padding: 10,
    },
    categoryItem: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 0,
        paddingHorizontal: 15,
        paddingVertical: 12,
        marginVertical: 4, // מרווח בין השורות
        width: '100%', // רוחב מלא
    },
    categoryText: {
        fontSize: 16,
        color: '#333',
        textAlign: 'right',
    },
    categorySelected: {
        backgroundColor: '#f44336',
        borderColor: '#f44336',
    },
    categoryTextSelected: {
        color: '#fff',
    },
    buttonContainer: {
        marginTop: 20,
        width: '100%',
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        gap: 10,
    },
    button: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 20,
        alignItems: 'center',
    },
    saveButton: {
        backgroundColor: '#f44336',
    },
    cancelButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#f44336',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    cancelButtonText: {
        color: '#f44336',
        fontWeight: '600',
        fontSize: 16,
    },
    avatarSection: {
        alignItems: 'center',
        marginVertical: 20,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginBottom: 10,
    },
    avatarWrapper: {
        position: 'relative',
    },
    cameraIcon: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 5,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#eee',
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
        fontSize: 14,
        padding: 20,
    }
});

export default EditProfileScreen;
