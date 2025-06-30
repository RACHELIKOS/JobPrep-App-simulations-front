import {
    StyleSheet,
    Text,
    View,
    Alert,
    TextInput,
    Pressable,
    ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useForm, Controller } from "react-hook-form";
import { useDispatch } from "react-redux";

import { UpdateExpertAutoMessageEntry, GetExpertAutoMessagesById } from "@/api/redux/services/ExpertService";
import { updateAutoMessage } from "@/api/redux/slices/ExpertSlice";
import { ExpertAutoMessages } from "@/types/types";
import { logInUser } from "@/api/redux/thunks/userThunk";
import { useReduxDispatch } from "@/api/store";
import { updateAutoMessagesThunk } from "@/api/redux/thunks/expertThunk";

type MessageType = "technicalUpdate" | "beforeSimulation" | "noAvailability";

interface AutoMessageData {
    enabled: boolean;
    message: string;
}

interface AutoMessageItemProps {
    type: MessageType;
    title: string;
    expertId: string;
    data: AutoMessageData;
    onSave: (type: MessageType, updated: AutoMessageData) => void;
}

const AutoMessageItem = ({
    type,
    title,
    expertId,
    data,
    onSave,
}: AutoMessageItemProps) => {
    const { control, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: { message: data.message },
    });
    const [isActivated, setIsActivated] = useState(data.enabled);

    const onSubmit = async (formData: { message: string }) => {
        try {
            const updated = { message: formData.message, enabled: isActivated };
            await UpdateExpertAutoMessageEntry(expertId, type, updated);
            onSave(type, updated);
            Alert.alert("Message Saved", formData.message);
            reset({ message: formData.message });
        } catch (error) {
            Alert.alert("Error", "Could not update message");
        }
    };

    return (
        <View style={styles.itemContainer}>
            <View style={styles.headerRow}>
                <Text style={styles.itemTitle}>{title}</Text>
                <Ionicons
                    name={!isActivated ? "notifications-off-outline" : "notifications"}
                    size={24}
                    color="#f00"
                    onPress={() => setIsActivated(!isActivated)}
                />
            </View>

            {isActivated && (
                <>
                    <Controller
                        control={control}
                        rules={{ required: true }}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <TextInput
                                style={styles.textInput}
                                placeholder="Enter your message..."
                                multiline
                                numberOfLines={3}
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                            />
                        )}
                        name="message"
                    />
                    {errors.message && (
                        <Text style={styles.errorText}>Message is required.</Text>
                    )}

                    <Pressable style={styles.button} onPress={handleSubmit(onSubmit)}>
                        <Text style={styles.buttonText}>Save Message</Text>
                    </Pressable>
                </>
            )}
        </View>
    );
};

const AutomaticMessages = () => {
    const dispatch = useDispatch();
    const reduxDsipatch = useReduxDispatch();
    const [autoMessages, setAutoMessages] = useState<ExpertAutoMessages>({
        technicalUpdate: { enabled: false, message: "" },
        beforeSimulation: { enabled: false, message: "" },
        noAvailability: { enabled: false, message: "" },
    });
    const expertId = '680747ac22a9b7f071152b97';

    const emptyAutoMessages: ExpertAutoMessages = {
        noAvailability: { message: "", enabled: false },
        beforeSimulation: { message: "", enabled: false },
        technicalUpdate: { message: "", enabled: false },
    };

    useEffect(() => {
    if (expertId) {
        reduxDsipatch(
            logInUser({
                userId: expertId,
                userFirstName: "Mike",
                userLastName: "Johnson",
                userEmail: "mike@gmail.com",
                userPhoneNumber: "15247854985",
                role: "user",
            })
        );

        const emptyAutoMessages: ExpertAutoMessages = {
            noAvailability: { message: "", enabled: false },
            beforeSimulation: { message: "", enabled: false },
            technicalUpdate: { message: "", enabled: false },
        };

        reduxDsipatch(updateAutoMessagesThunk(expertId, emptyAutoMessages));
    }
}, [expertId]);



    useEffect(() => {
        const loadMessages = async () => {
            try {
                const serverData = await GetExpertAutoMessagesById(expertId);
                if (serverData) {
                    setAutoMessages(serverData);
                    dispatch(updateAutoMessage({ expertId, autoMessages: serverData }));
                }
            } catch (err) {
                console.error("Failed to load auto messages:", err);
            }
        };
        loadMessages();
    }, [expertId]);


    const handleSave = (type: MessageType, updated: AutoMessageData) => {
        const updatedMessages = {
            ...autoMessages,
            [type]: updated,
        };
        setAutoMessages(updatedMessages);
        reduxDsipatch(updateAutoMessagesThunk(expertId, emptyAutoMessages));
    };

    const autoMessageConfig = [
        { type: "technicalUpdate", title: "Technical Update Message" },
        { type: "beforeSimulation", title: "Before Simulation Message" },
        { type: "noAvailability", title: "No Availability Message" },
    ] as const;

    return (
        <ScrollView style={styles.container}>
            {autoMessageConfig.map(({ type, title }) => (
                <AutoMessageItem
                    key={type}
                    type={type}
                    title={title}
                    expertId={expertId}
                    data={autoMessages[type]}
                    onSave={handleSave}
                />
            ))}
        </ScrollView>
    );
};

export default AutomaticMessages;

const styles = StyleSheet.create({
    container: {
        padding: 20,
    },
    itemContainer: {
        marginBottom: 24,
        backgroundColor: "#F5F5F5",
        padding: 16,
        borderRadius: 12,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    itemTitle: {
        fontSize: 18,
        fontWeight: "600",
    },
    textInput: {
        borderColor: "#ccc",
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        textAlignVertical: "top",
        backgroundColor: "#fff",
        marginBottom: 10,
    },
    errorText: {
        color: "red",
        marginBottom: 8,
    },
    button: {
        backgroundColor: "#f44336",
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignItems: "center",
        alignSelf: "flex-start",
    },
    buttonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },
});



















// //this code is good, but only for one type of message:
// import { StyleSheet, Text, View, TouchableOpacity, TextInput, Alert, Button, Pressable, ScrollView } from 'react-native';
// import React, { useState } from 'react';
// import { Ionicons } from '@expo/vector-icons';
// import { useForm, Controller } from "react-hook-form";



// const AutomaticMessages = () => {
//     const [isActivated, setIsActivated] = useState(false);
//     const [automaticMessage, setAutomaticMessage] = useState("This Would Be The Initial Message...")
//     const { control, handleSubmit, formState: { errors }, reset } = useForm({
//         defaultValues: {
//             message: automaticMessage,
//         },
//     });

//     const onSubmit = (data: any) => {
//         setAutomaticMessage(data.message);
//         console.log(data.message)
//         Alert.alert("Message Saved", data.message);
//         reset({ message: data.message });
//     };

//     const handleBellPress = () => {
//         setIsActivated(!isActivated);
//     };

//     return (
//         <View style={styles.container}>
//             <Text style={styles.statusText}>
//                 Automatic Messages For is {isActivated ? "Activated" : "Deactivated"}
//             </Text>

//             <Ionicons
//                 name={!isActivated ? "notifications-off-outline" : "notifications"}
//                 size={32}
//                 color='#f00'
//                 onPress={handleBellPress}
//                 style={styles.icon}
//             />
//             <ScrollView>
//                 {isActivated && (
//                     <View style={styles.formContainer}>
//                         <Text style={styles.label}>Set your automatic message:</Text>

//                         <Controller
//                             control={control}
//                             rules={{ required: true }}
//                             render={({ field: { onChange, onBlur, value } }) => (
//                                 <TextInput
//                                     style={styles.textInput}
//                                     placeholder="Enter your message here..."
//                                     multiline
//                                     numberOfLines={4}
//                                     onBlur={onBlur}
//                                     onChangeText={onChange}
//                                     value={value}
//                                 />
//                             )}
//                             name="message"
//                         />
//                         {errors.message && <Text style={styles.errorText}>This field is required.</Text>}

//                         <Pressable style={styles.button} onPress={handleSubmit(onSubmit)}>
//                             <Text style={styles.buttonText}>Save Message</Text>
//                         </Pressable>
//                     </View>
//                 )}
//             </ScrollView>
//         </View>
//     );
// };

// export default AutomaticMessages;

// const styles = StyleSheet.create({
//     container: {
//         padding: 20,
//     },
//     statusText: {
//         fontSize: 18,
//         marginBottom: 10,
//         fontWeight: '500',
//     },
//     icon: {
//         marginBottom: 20,
//         alignSelf: 'flex-start',
//     },
//     formContainer: {
//         backgroundColor: '#F5F5F5',
//         padding: 16,
//         borderRadius: 12,
//         shadowColor: '#000',
//         shadowOpacity: 0.05,
//         shadowRadius: 6,
//         shadowOffset: { width: 0, height: 3 },
//         elevation: 2,
//     },
//     label: {
//         fontSize: 16,
//         marginBottom: 8,
//     },
//     textInput: {
//         borderColor: '#ccc',
//         borderWidth: 1,
//         borderRadius: 8,
//         padding: 12,
//         fontSize: 16,
//         textAlignVertical: 'top',
//         backgroundColor: '#fff',
//         marginBottom: 10,
//     },
//     errorText: {
//         color: 'red',
//         marginBottom: 8,
//     },
//     button: {
//         backgroundColor: '#f44336',
//         paddingVertical: 10,
//         paddingHorizontal: 16,
//         borderRadius: 8,
//         alignItems: 'center',
//         alignSelf: 'flex-start',
//     },
//     buttonText: {
//         color: '#fff',
//         fontSize: 14,
//         fontWeight: '600',
//     },
// });