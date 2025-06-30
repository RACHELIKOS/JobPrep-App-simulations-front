

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, Alert, Image, RefreshControl, I18nManager, TouchableOpacity, TextInput, Linking } from 'react-native';
import { Text, useTheme, Card, Title, Paragraph, Button, Menu, Divider, Portal, Dialog } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { User, Expert } from "@/types/types";
import { UserSliceState } from '../../api/redux/slices/userSlice';

const BASE_URL = 'http://10.0.2.2:4000';
// const BASE_URL = 'http://localhost:4000';
type Message = {
    _id?: string;
    sender: string;
    message: string;
    timestamp: string;
};

type Complaint = {
    _id: string;
    createdBy?: string;
    againstUser?: string;
    simulationId?: string;
    subject: string;
    description: string;
    status: 'open' | 'in_review' | 'resolved' | 'rejected';
    messages: Message[];
    issueType?: string; // סוג הבעיה
    reporterName?: string;
    reporterEmail?: string;
    images?: string[];
    createdAt: string;
    updatedAt: string;
};

// הודעות מערכת ראשוניות
const INITIAL_SYSTEM_MESSAGES: Record<Complaint['status'], string> = {
    'open': 'המערכת: תלונתך התקבלה ותטופל בהקדם. אנו מעריכים את סבלנותך.',
    'in_review': 'המערכת: תלונתך נמצאת כעת בבדיקה אצל הצוות הרלוונטי.',
    'resolved': 'המערכת: תלונתך סומנה כ"נפתרה". אם הבעיה עדיין קיימת, אנא פתח תלונה חדשה.',
    'rejected': 'המערכת: תלונתך נדחתה. לפרטים נוספים, ניתן לפנות לתמיכה.',
};

const MyComplaintsScreen: React.FC = () => {
    const theme = useTheme();
    const navigation = useNavigation();

    const userState: UserSliceState = useSelector((state: { user: UserSliceState }) => state.user);
    const { currentUser, token } = userState;

    const isLoggedIn = !!token && !!currentUser && !!currentUser._id;

    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const [menuVisibleId, setMenuVisibleId] = useState<string | null>(null);
    const openMenu = (id: string) => setMenuVisibleId(id);
    const closeMenu = () => setMenuVisibleId(null);

    const [editMessageDialogVisible, setEditMessageDialogVisible] = useState(false);
    const [currentEditingComplaintId, setCurrentEditingComplaintId] = useState<string | null>(null);
    const [adminMessageInput, setAdminMessageInput] = useState<string>('');

    const [confirmStatusDialogVisible, setConfirmStatusDialogVisible] = useState(false);
    const [statusChangeDetails, setStatusChangeDetails] = useState<{ id: string; newStatus: Complaint['status']; defaultMessage: string } | null>(null);

    // const isUserAdmin = currentUser?.role === 'admin' || currentUser?.role === 'support';
    const isUserAdmin = currentUser && 'role' in currentUser && currentUser.role === 'admin';
    const fetchComplaints = async () => {
        setLoading(true);
        setError(null);

        if (!isLoggedIn) {
            setError('Please log in to view complaints.');
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get(`${BASE_URL}/api/complaints`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const fetchedComplaints: Complaint[] = response.data.complaints;
            const filteredComplaints = isUserAdmin
                ? fetchedComplaints
                : fetchedComplaints.filter(c => {
                    const matchesUser = c.createdBy === currentUser!._id;
                    const matchesEmail = c.reporterEmail === currentUser!.email;
                    return matchesUser || matchesEmail;
                });

            setComplaints(filteredComplaints);
        } catch (e: any) {
            setError('Failed to load complaints. Please try again later.');
            Alert.alert('שגיאה', 'אירעה שגיאה בטעינת התלונות. אנא נסה שוב מאוחר יותר.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        console.log('currentUser:', currentUser);
        console.log('currentUser.role:', currentUser?.role);
        if (isLoggedIn) {
            fetchComplaints();
        } else {
            setLoading(false);
            setError('Please log in to view your complaints.');
        }
    }, [isLoggedIn, token, currentUser?._id, currentUser?.role, currentUser?.email]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchComplaints();
    };

    const getStatusColor = (status: Complaint['status']) => {
        switch (status) {
            case 'open': return theme.colors.primary;
            case 'in_review': return '#f39c12';
            case 'resolved': return '#27ae60';
            case 'rejected': return '#e74c3c';
            default: return theme.colors.onSurfaceVariant;
        }
    };

    const getStatusDisplayName = (status: Complaint['status']) => {
        switch (status) {
            case 'open': return 'פתוח';
            case 'in_review': return 'בבדיקה';
            case 'resolved': return 'נפתר';
            case 'rejected': return 'נדחה';
            default: return status;
        }
    };

    const initiateStatusChange = (complaintId: string, newStatus: Complaint['status']) => {
        if (!isUserAdmin) {
            Alert.alert('שגיאה', 'אין לך הרשאה לשנות סטטוס תלונה.');
            return;
        }
        closeMenu();

        const defaultMessage = INITIAL_SYSTEM_MESSAGES[newStatus]; // השתמש בהודעת המערכת
        setStatusChangeDetails({ id: complaintId, newStatus, defaultMessage });
        setConfirmStatusDialogVisible(true);
    };

    const confirmStatusChange = async () => {
        if (!statusChangeDetails) {
            return;
        }

        const { id: complaintId, newStatus, defaultMessage } = statusChangeDetails;

        try {
            const response = await axios.patch(
                `${BASE_URL}/api/complaints/${complaintId}/status`,
                { status: newStatus },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            setComplaints(prevComplaints => {
                const updatedComplaints = prevComplaints.map(comp =>
                    comp._id === complaintId
                        ? {
                            ...comp, status: newStatus,
                            messages: [
                                ...comp.messages,
                                {
                                    sender: currentUser && currentUser._id ? currentUser._id : 'system', // תמיד string
                                    message: defaultMessage,
                                    timestamp: new Date().toISOString(),
                                }
                            ]
                        }
                        : comp
                );
                return updatedComplaints;
            });

            setConfirmStatusDialogVisible(false);
            setStatusChangeDetails(null);
            Alert.alert('הצלחה', `סטטוס תלונה ${complaintId} עודכן ל-${getStatusDisplayName(newStatus)}.`);
        } catch (e: any) {
            Alert.alert('שגיאה', 'אירעה שגיאה בעדכון הסטטוס. אנא נסה שוב.');
        }
    };

    const handleEditAdminMessage = (complaintId: string) => {
        if (!isUserAdmin) {
            Alert.alert('שגיאה', 'אין לך הרשאה לערוך הודעות אדמין.');
            return;
        }
        closeMenu();
        const complaintToEdit = complaints.find(comp => comp._id === complaintId);
        if (complaintToEdit) {
            setCurrentEditingComplaintId(complaintId);
            // מציאת הודעת המנהל האחרונה שנשלחה ע"י המשתמש המחובר (האדמין עצמו)
            // אם אין הודעה כזו שנשלחה ע"י האדמין, נציג את הודעת המערכת הראשונית כברירת מחדל
            const lastAdminMessageObj = complaintToEdit.messages
                .filter(msg => msg.sender === currentUser!._id)
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

            setAdminMessageInput(lastAdminMessageObj?.message || INITIAL_SYSTEM_MESSAGES[complaintToEdit.status]);
            setEditMessageDialogVisible(true);
        }
    };

    const saveAdminMessage = async () => {
        if (currentEditingComplaintId && currentUser && currentUser._id) {
            try {
                const response = await axios.post(
                    `${BASE_URL}/api/complaints/${currentEditingComplaintId}/messages`,
                    { sender: currentUser._id, message: adminMessageInput },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                setComplaints(prevComplaints => {
                    return prevComplaints.map(comp =>
                        comp._id === currentEditingComplaintId
                            ? { ...comp, messages: [...comp.messages, response.data.newMessage] }
                            : comp
                    );
                });

                setEditMessageDialogVisible(false);
                setCurrentEditingComplaintId(null);
                setAdminMessageInput('');
                Alert.alert('הצלחה', 'הודעת מנהל עודכנה בהצלחה.');
            } catch (e: any) {
                Alert.alert('שגיאה', 'אירעה שגיאה בעדכון הודעת המנהל. אנא נסה שוב.');
            }
        }
    };

    const handleImagePress = (imageUrl: string) => {
        Alert.alert(
            "צפה בתמונה",
            "האם ברצונך לפתוח את התמונה בדפדפן או להוריד אותה?",
            [
                { text: "ביטול", style: "cancel" },
                {
                    text: "פתח בדפדפן",
                    onPress: () => Linking.openURL(imageUrl),
                },
                {
                    text: "הורד",
                    onPress: () => {
                        // יש צורך לממש לוגיקת הורדה ספציפית לפלטפורמה (iOS/Android)
                        // לדוגמה, באמצעות react-native-fs או Libraries אחרות
                        Alert.alert("הורדה", "פונקציית ההורדה דורשת מימוש נוסף בהתאם לפלטפורמה.");
                        // דוגמה (יש להוסיף את הספרייה המתאימה ולהגדיר הרשאות):
                        // import RNFS from 'react-native-fs';
                        // const filename = imageUrl.split('/').pop();
                        // const localFile = `${RNFS.DocumentDirectoryPath}/${filename}`;
                        // RNFS.downloadFile({ fromUrl: imageUrl, toFile: localFile }).promise
                        //     .then(() => Alert.alert("הורדה", `התמונה נשמרה ב: ${localFile}`))
                        //     .catch(err => Alert.alert("שגיאת הורדה", err.message));
                    },
                },
            ]
        );
    };

    const renderComplaintItem = ({ item }: { item: Complaint }) => {
        // מציאת הודעת המנהל האחרונה שנשלחה על ידי המשתמש המחובר (האדמין עצמו)
        const lastAdminMessageObj = item.messages
            .filter(msg => isUserAdmin && currentUser && msg.sender === currentUser._id)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

        // אם אין הודעה מנהל ספציפית מהאדמין המחובר, נציג הודעת מערכת ראשונית
        const displayAdminMessage = lastAdminMessageObj?.message || INITIAL_SYSTEM_MESSAGES[item.status] || 'אין הודעת מנהל עדיין.';

        const isComplaintReporter = item.reporterEmail === currentUser?.email || item.createdBy === currentUser?._id;
        const displayReporterInfo = isUserAdmin && (item.reporterName || item.reporterEmail);

        return (
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                    // כאן תוכל לנווט למסך פרטי תלונה מפורט יותר
                    Alert.alert(
                        'פרטי תלונה',
                        `נושא: ${item.subject}\nסטטוס: ${getStatusDisplayName(item.status)}\nסוג בעיה: ${item.issueType || 'לא צוין'}\nתיאור: ${item.description}\n${isUserAdmin ? `מאת: ${item.reporterName || item.reporterEmail || 'אנונימי'}\n` : ''}הודעת מנהל: ${displayAdminMessage}\n\n(כאן יופיע מסך פרטי התלונה המלא)`,
                        [{ text: 'אישור' }]
                    );
                }}
            >
                <Card style={styles.card}>
                    <Card.Content>
                        <View style={styles.cardHeader}>
                            <Title style={styles.cardTitle}>{item.subject}</Title>
                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                                <Text style={styles.statusBadgeText}>
                                    {getStatusDisplayName(item.status)}
                                </Text>
                            </View>
                        </View>

                        {item.issueType && (
                            <View style={styles.infoRow}>
                                <Icon name="tag" size={16} color={theme.colors.onSurfaceVariant} style={I18nManager.isRTL ? { marginLeft: 5 } : { marginRight: 5 }} />
                                <Paragraph style={styles.issueTypeText}>
                                    סוג בעיה: {item.issueType}
                                </Paragraph>
                            </View>
                        )}

                        <Paragraph style={styles.cardDescription} numberOfLines={3}>
                            {item.description}
                        </Paragraph>

                        {displayReporterInfo && (
                            <View style={styles.reporterInfoContainer}>
                                <Icon name="account-tie" size={16} color={theme.colors.onSurfaceVariant} style={I18nManager.isRTL ? { marginLeft: 5 } : { marginRight: 5 }} />
                                <Text style={styles.reporterInfoText}>
                                    מאת: {item.reporterName || item.reporterEmail}
                                </Text>
                            </View>
                        )}

                        <View style={styles.infoRow}>
                            <Icon name="calendar" size={16} color={theme.colors.onSurfaceVariant} style={I18nManager.isRTL ? { marginLeft: 5 } : { marginRight: 5 }} />
                            <Paragraph style={styles.cardDate}>
                                נשלח ב: {new Date(item.createdAt).toLocaleDateString('he-IL')}
                            </Paragraph>
                        </View>

                        {item.images && item.images.length > 0 && (
                            <View style={styles.attachmentsContainer}>
                                <Icon name="image-multiple" size={16} color={theme.colors.onSurfaceVariant} style={I18nManager.isRTL ? { marginLeft: 5 } : { marginRight: 5 }} />
                                <Text style={styles.attachmentsText}>קיימים {item.images.length} קבצים מצורפים:</Text>
                                {item.images.slice(0, 3).map((path, index) => ( // הצג עד 3 תמונות ממוזערות
                                    <TouchableOpacity key={index} onPress={() => handleImagePress(`${BASE_URL}/${path}`)}>
                                        <Image source={{ uri: `${BASE_URL}/${path}` }} style={styles.attachmentThumbnail} />
                                    </TouchableOpacity>
                                ))}
                                {item.images.length > 3 && (
                                    <Text style={styles.moreImagesText}>+{item.images.length - 3} נוספים</Text>
                                )}
                            </View>
                        )}

                        <View style={styles.adminMessageContainer}>
                            <Icon name="information-outline" size={16} color={theme.colors.onSurfaceVariant} style={I18nManager.isRTL ? { marginLeft: 5 } : { marginRight: 5 }} />
                            <Paragraph style={styles.adminMessageText}>
                                מנהל: {displayAdminMessage}
                            </Paragraph>
                            {isUserAdmin && (
                                <TouchableOpacity onPress={() => handleEditAdminMessage(item._id)} style={styles.editMessageButton}>
                                    <Icon name="pencil" size={20} color={theme.colors.primary} />
                                </TouchableOpacity>
                            )}
                        </View>

                        <Divider style={styles.cardDivider} />

                        <View style={styles.cardActions}>
                            {/* <Button
                                mode="text"
                                onPress={() => {
                                    Alert.alert(
                                        'פרטי תלונה',
                                        `נושא: ${item.subject}\nסטטוס: ${getStatusDisplayName(item.status)}\nסוג בעיה: ${item.issueType || 'לא צוין'}\nתיאור: ${item.description}\n${isUserAdmin ? `מאת: ${item.reporterName || item.reporterEmail || 'אנונימי'}\n` : ''}הודעת מנהל: ${displayAdminMessage}\n\n(כאן יופיע מסך פרטי התלונה המלא)`,
                                        [{ text: 'אישור' }]
                                    );
                                }}
                                labelStyle={styles.detailsButtonLabel}
                                contentStyle={I18nManager.isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' }}
                                icon="eye"
                            >
                                הצג פרטים
                            </Button> */}

                            {isUserAdmin && (
                                <Menu
                                    visible={menuVisibleId === item._id}
                                    onDismiss={closeMenu}
                                    anchor={
                                        <Button mode="outlined" onPress={() => openMenu(item._id)} icon="chevron-down" style={styles.changeStatusButton}>
                                            שנה סטטוס
                                        </Button>
                                    }
                                >
                                    {item.status !== 'open' && (
                                        <Menu.Item onPress={() => initiateStatusChange(item._id, 'open')} title="פתוח" />
                                    )}
                                    {item.status !== 'in_review' && (
                                        <Menu.Item onPress={() => initiateStatusChange(item._id, 'in_review')} title="בבדיקה" />
                                    )}
                                    {item.status !== 'resolved' && (
                                        <Menu.Item onPress={() => initiateStatusChange(item._id, 'resolved')} title="נפתר" />
                                    )}
                                    {item.status !== 'rejected' && (
                                        <>
                                            <Divider />
                                            <Menu.Item onPress={() => initiateStatusChange(item._id, 'rejected')} title="נדחה" />
                                        </>
                                    )}
                                </Menu>
                            )}
                        </View>
                    </Card.Content>
                </Card>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={[styles.centerContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={[styles.messageText, { color: theme.colors.onSurfaceVariant }]}>טוען את התלונות שלך...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={[styles.centerContainer, { backgroundColor: theme.colors.background }]}>
                <Icon name="alert-circle-outline" size={40} color={theme.colors.error} />
                <Text style={[styles.messageText, { color: theme.colors.error, textAlign: 'center' }]}>{error}</Text>
                <Button mode="contained" onPress={fetchComplaints} style={{ marginTop: 20 }}>
                    נסה שוב
                </Button>
            </View>
        );
    }

    if (complaints.length === 0) {
        return (
            <View style={[styles.centerContainer, { backgroundColor: theme.colors.background }]}>
                <Icon name="check-circle-outline" size={40} color={theme.colors.onSurfaceVariant} />
                <Text style={[styles.messageText, { color: theme.colors.onSurfaceVariant, textAlign: 'center' }]}>
                    {isUserAdmin ? 'לא נמצאו תלונות במערכת.' : 'עדיין לא הגשת תלונות.'}
                </Text>
                {!isUserAdmin && (
                    <Button
                        mode="contained"
                        onPress={() => navigation.navigate('ReportIssue' as never)}
                        style={{ marginTop: 20 }}
                    >
                        הגש תלונה חדשה
                    </Button>
                )}
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.screenTitle, { color: theme.colors.onSurface }]}>
                {isUserAdmin ? 'מנהל - כל התלונות' : 'התלונות שלי'}
            </Text>
            <FlatList
                data={complaints}
                keyExtractor={(item) => item._id}
                renderItem={renderComplaintItem}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[theme.colors.primary]}
                        tintColor={theme.colors.primary}
                    />
                }
                extraData={complaints}
            />

            <Portal>
                <Dialog visible={editMessageDialogVisible} onDismiss={() => setEditMessageDialogVisible(false)}>
                    <Dialog.Title>ערוך הודעת מנהל</Dialog.Title>
                    <Dialog.Content>
                        <TextInput
                            style={styles.messageTextInput}
                            multiline
                            numberOfLines={4}
                            value={adminMessageInput}
                            onChangeText={setAdminMessageInput}
                            placeholder="הכנס הודעת מנהל"
                            selectionColor={theme.colors.primary}
                            underlineColorAndroid="transparent"
                        />
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setEditMessageDialogVisible(false)}>ביטול</Button>
                        <Button onPress={saveAdminMessage}>שמור</Button>
                    </Dialog.Actions>
                </Dialog>

                <Dialog visible={confirmStatusDialogVisible} onDismiss={() => setConfirmStatusDialogVisible(false)}>
                    <Dialog.Title>אשר שינוי סטטוס</Dialog.Title>
                    <Dialog.Content>
                        <Paragraph>
                            האם אתה בטוח שברצונך לשנות את הסטטוס של תלונה{' '}
                            <Text style={{ fontWeight: 'bold' }}>{statusChangeDetails?.id}</Text> ל{' '}
                            <Text style={{ fontWeight: 'bold', color: getStatusColor(statusChangeDetails?.newStatus || 'open') }}>
                                "{getStatusDisplayName(statusChangeDetails?.newStatus || 'open')}"
                            </Text>
                            ?
                        </Paragraph>
                        <Paragraph style={{ marginTop: 10, fontStyle: 'italic' }}>
                            הודעת ברירת מחדל תהיה: "{statusChangeDetails?.defaultMessage}"
                        </Paragraph>
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setConfirmStatusDialogVisible(false)}>ביטול</Button>
                        <Button onPress={confirmStatusChange}>שנה</Button> {/* Corrected closing tag here */}
                    </Dialog.Actions>
                </Dialog>
            </Portal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
    },
    screenTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#333',
    },
    listContent: {
        paddingBottom: 20,
    },
    card: {
        marginVertical: 10,
        borderRadius: 12,
        elevation: 5,
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: '600',
        flexShrink: 1,
        marginRight: 15,
        color: '#333',
    },
    statusBadge: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 80,
    },
    statusBadgeText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 13,
        textAlign: 'center',
    },
    issueTypeText: { // סגנון חדש עבור סוג הבעיה
        fontSize: 15,
        fontWeight: 'bold',
        color: '#555',
        marginBottom: 5,
    },
    cardDescription: {
        fontSize: 15,
        color: '#666',
        marginBottom: 8,
        lineHeight: 22,
    },
    reporterInfoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
        paddingVertical: 5,
        paddingHorizontal: 8,
        backgroundColor: '#f9f9f9',
        borderRadius: 5,
        alignSelf: 'flex-start',
    },
    reporterInfoText: {
        fontSize: 14,
        color: '#444',
        fontWeight: '500',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },
    cardDate: {
        fontSize: 13,
        color: '#777',
        marginLeft: I18nManager.isRTL ? 0 : 5,
        marginRight: I18nManager.isRTL ? 5 : 0,
    },
    attachmentsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 10,
        backgroundColor: '#eef',
        padding: 8,
        borderRadius: 8,
        flexWrap: 'wrap', // כדי שהתמונות יגלשו לשורה הבאה אם יש יותר מדי
    },
    attachmentsText: {
        fontSize: 13,
        color: '#555',
        marginLeft: I18nManager.isRTL ? 0 : 5,
        marginRight: I18nManager.isRTL ? 5 : 0,
        // flex: 1, // הסרנו flex:1 כדי לאפשר לתמונות להיות באותה שורה
    },
    attachmentThumbnail: {
        width: 50, // הגדלנו מעט את גודל התמונה הממוזערת
        height: 50,
        borderRadius: 8, // פינות מעוגלות יותר
        resizeMode: 'cover',
        marginLeft: I18nManager.isRTL ? 0 : 8, // מרווח בין התמונות
        marginRight: I18nManager.isRTL ? 8 : 0,
        borderWidth: 1, // הוספנו מסגרת עדינה
        borderColor: '#ddd',
    },
    moreImagesText: {
        fontSize: 12,
        // color: theme.colors.primary,
        fontWeight: 'bold',
        marginLeft: I18nManager.isRTL ? 0 : 8,
        marginRight: I18nManager.isRTL ? 8 : 0,
    },
    adminMessageContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#e8f5e9',
        borderRadius: 8,
        padding: 10,
        marginTop: 15,
        borderLeftWidth: 4,
        borderLeftColor: '#4CAF50',
    },
    adminMessageText: {
        flex: 1,
        fontSize: 14,
        color: '#2e7d32',
        fontStyle: 'italic',
        lineHeight: 20,
    },
    editMessageButton: {
        marginLeft: I18nManager.isRTL ? 0 : 10,
        marginRight: I18nManager.isRTL ? 10 : 0,
        padding: 5,
        alignSelf: 'center',
    },
    cardDivider: {
        marginVertical: 15,
        backgroundColor: '#eee',
    },
    cardActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
    },
    detailsButtonLabel: {
        fontSize: 14,
        fontWeight: '500',
    },
    changeStatusButton: {
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ccc',
        paddingHorizontal: 5,
        paddingVertical: 2,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    messageText: {
        marginTop: 15,
        fontSize: 17,
        lineHeight: 24,
    },
    messageTextInput: {
        minHeight: 120,
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        textAlignVertical: 'top',
        fontSize: 16,
        color: '#333',
        backgroundColor: '#f8f8f8',
    },
});

export default MyComplaintsScreen;