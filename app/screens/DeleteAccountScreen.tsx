import { StyleSheet, Modal, Pressable, Text, View, TextInput, ScrollView, ActivityIndicator, Button, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { useForm, useController, UseControllerProps, SubmitHandler } from 'react-hook-form'
import React, { useState } from 'react';
import { useReduxDispatch } from '@/api/store';

import { logoutUser } from '@/api/redux/thunks/userThunk';

type FormValues = {
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword: string,
}
function Input(props: UseControllerProps<FormValues> & { placeholder: string; isPassword?: boolean }) {
    const { field, fieldState } = useController(props);
    const [secure, setSecure] = useState(props.isPassword ?? false);

    return (
        <View style={styles.inputWrapper}>
            <View style={styles.inputWrapper}>
                <TextInput
                    style={styles.input}
                    placeholder={props.placeholder}
                    placeholderTextColor="gray"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    secureTextEntry={secure}
                />
                {props.isPassword && (
                    <TouchableOpacity onPress={() => setSecure(!secure)}>
                        <Text style={styles.eye}>{secure ? '👁️' : '🙈'}</Text>
                    </TouchableOpacity>
                )}
                {fieldState.error && (
                    <Text style={styles.errorText}>{fieldState.error.message}</Text>
                )}
            </View>
        </View>
    )
}
const DeleteAccountScreen = () => {
    const {
        handleSubmit,
        control,
        watch,
        formState: { isValid },
    } = useForm<FormValues>({
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
        mode: "onChange",
    });

    const [modalVisible, setModalVisible] = useState(false);
    const dispatch = useReduxDispatch();

    const onSubmit = (data: FormValues) => {
        console.log("Form data submitted: ", data);
        setModalVisible(true);
    };

    const confirmDelete = () => {
        setModalVisible(false);
        dispatch(logoutUser());
        router.push('/screens/AccountDeletedScreen');
    };

    return (
        <>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.title}>We are sorry to see you leave </Text>
                <Text style={styles.subtitle}>Please fill in the required fields below</Text>

                <Input control={control} name='firstName' placeholder='First Name' rules={{ required: "First name is required" }} />
                <Input control={control} name='lastName' placeholder='Last Name' rules={{ required: "Last name is required" }} />
                <Input control={control} name='email' placeholder='Email' rules={{
                    required: "Email is required",
                    pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Invalid email address'
                    },
                }} />
                <Input control={control} name='password' placeholder='Password' isPassword rules={{ required: "Password is required" }} />
                <Input
                    control={control}
                    name='confirmPassword'
                    placeholder='Conform Password'
                    isPassword
                    rules={{
                        required: "Confirm Password is required",
                        validate: (value) =>
                            value === watch('password') || "password do not match"
                    }}
                />

                <TouchableOpacity
                    style={[styles.button, !isValid && styles.buttonDisabled]}
                    onPress={handleSubmit(onSubmit)}
                    disabled={!isValid}
                >
                    <Text style={styles.buttonText}>Delete Account</Text>
                </TouchableOpacity>
            </ScrollView>
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>Are you sure?</Text>
                        <Text style={styles.modalMessage}>This action can't be undone.</Text>

                        <View style={styles.modalButtonRow}>
                            <Pressable
                                onPress={confirmDelete}
                                style={({ pressed }) => [
                                    styles.modalButton,
                                    pressed ? styles.modalButtonPressed : styles.modalButtonIdle,
                                ]}
                            >
                                <Text style={styles.modalButtonText}>
                                    Yes
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={() => setModalVisible(false)}
                                style={({ pressed }) => [
                                    styles.modalButton,
                                    pressed ? styles.modalButtonPressed : styles.modalButtonIdle,
                                ]}
                            >
                                <Text style={styles.modalButtonText}>
                                    No
                                </Text>
                            </Pressable>

                        </View>
                    </View>
                </View>
            </Modal>

        </>
    );
};

export default DeleteAccountScreen;

const styles = StyleSheet.create({
    container: {
        padding: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitle: {
        marginBottom: 20,
        fontSize: 16,
        textAlign: 'center',

    },
    inputWrapper: {
        marginBottom: 15,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    input: {
        flex: 1,
        padding: 10,
    },
    eye: {
        fontSize: 18,
        marginLeft: 10,
    },
    errorText: {
        color: 'red',
        fontSize: 12,
        marginTop: 5,
    },
    button: {
        backgroundColor: '#008080',
        padding: 12,
        borderRadius: 6,
        marginTop: 20,
        alignItems: 'center',
    },
    buttonDisabled: {
        backgroundColor: '#ccc',
    },
    buttonText: {
        color: 'white',
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalBox: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        width: '90%',
        maxWidth: 300,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 10,
        textAlign: 'center',
    },
    modalMessage: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 20,
    },
    modalButtonRow: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
        justifyContent: 'center',
    },
    modalButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    modalButtonIdle: {
        backgroundColor: '#e0e0e0',
    },
    modalButtonPressed: {
        backgroundColor: '#000',
    },
    modalButtonText: {
        fontWeight: '600',
        fontSize: 16,
        color: '#000', // default black
    },
    modalButtonTextIdle: {
        color: '#000',
    },
    modalButtonTextPressed: {
        color: '#fff',
    },


});