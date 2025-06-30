
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
  I18nManager, // Keep I18nManager for reference if needed elsewhere, but not used for alignment here
  Modal,
} from 'react-native';
import { TextInput, Button, Text, useTheme, RadioButton, Provider as PaperProvider } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';

import { TouchableOpacity } from 'react-native';
import { addIssue } from '../../api/redux/services/ExpertIssueServer';
import { useSelector } from 'react-redux';
import { DefaultTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { RootState } from '../../api/store';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation, useLocalSearchParams } from 'expo-router';
import { useRouter } from 'expo-router'
import ChatScreen from './ChatScreen'; // Assuming this component exists

interface User {
  _id: string;
  email: string;
  userName: string;
}

export const customTheme = {
  ...DefaultTheme,
  roundness: 8,
  colors: {
    ...DefaultTheme.colors,
    primary: '#FF9800',
    accent: '#FFA726',
    background: '#f5f7fa',
    surface: '#FFFFFF',
    text: '#34495e',
    placeholder: '#bdc3c7',
    onSurface: '#2c3e50',
    onSurfaceVariant: '#95a5a6',
    error: '#e74c3c',
    outline: '#e0e0e0',
  },
  fonts: {
    ...DefaultTheme.fonts,
  },
};

type FormData = {
  reporterName: string;
  reporterEmail: string;
  description: string;
  issueType: string;
  expertId?: string;
  createdBy: string;
};

const ReportIssueScreen: React.FC = () => {
  const theme = useTheme();

  const currentUser = useSelector((state: RootState) => state.user.currentUser) as User | null;
  const token = useSelector((state: RootState) => state.user.token);

  const navigation = useNavigation();
  const [pickedImages, setPickedImages] = useState<string[]>([]);
  const [isChatVisible, setIsChatVisible] = useState(false);

  const { expertId } = useLocalSearchParams();
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    getValues
  } = useForm<FormData>({
    defaultValues: {
      reporterName: currentUser?.userName || 'Guest User',
      reporterEmail: currentUser?.email || '',
      description: '',
      issueType: '',
      expertId: typeof expertId === 'string' ? expertId : undefined,
      createdBy: currentUser?._id || '',
    },
  });

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      // Logic for handling form errors if needed
    }
  }, [errors]);

  const onSubmit = async (data: FormData) => {
    try {
      if (!token) {
        Alert.alert('Authentication Error', 'User not authenticated. Please log in.');
        return;
      }
      if (!data.createdBy) {
        Alert.alert('Error', 'Creator ID is missing. Please ensure you are logged in.');
        return;
      }
      if (!data.reporterName || !data.reporterEmail) {
        Alert.alert('Error', 'Reporter name and email are required.');
        return;
      }

      const formData = new FormData();
      formData.append('reporterName', data.reporterName);
      formData.append('reporterEmail', data.reporterEmail);
      formData.append('description', data.description);
      formData.append('issueType', data.issueType);

      if (data.expertId) {
        formData.append('expertId', data.expertId);
      }
      formData.append('createdBy', data.createdBy);

      for (let i = 0; i < pickedImages.length; i++) {
        const uri = pickedImages[i];
        const fileName = uri.split('/').pop();
        const fileExtension = fileName?.split('.').pop() || 'jpg';
        const fileType = `image/${fileExtension}`;

        formData.append(`images`, {
          uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''),
          name: fileName,
          type: fileType,
        } as any);
      }

      const response = await addIssue(formData, token);
      console.log('Server response after adding issue:', response);

      // Using the custom, LTR-aligned Alert
      Alert.alert(
        'Issue Received',
        'The issue has been successfully sent! We will get back to you shortly.',
        [
          {
            text: 'OK', // Changed text to English
            onPress: () => {
              reset();
              setPickedImages([]);
              console.log('NAVIGATE TO /screens/DiscoverScreen');
              router.push('/');
            }
          },
        ]
      );
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message;
      Alert.alert('Error', `Failed to submit issue: ${errorMessage}. Please try again.`);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Sorry, we need camera roll permissions to make this work!'
        );
        return;
      }

      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newImages = result.assets.map(asset => asset.uri);
        setPickedImages(prevImages => [...prevImages, ...newImages]);
      }
    } catch (e: any) {
      Alert.alert("Image Picker Error", "Could not pick image. Please try again. Check console for details.");
    }
  };

  const removeImage = (imageUriToRemove: string) => {
    setPickedImages(prevImages => prevImages.filter(uri => uri !== imageUriToRemove));
  };

const issueCategories = [
  { label: 'Simulation Data Error', value: 'simulation-data-error' },
  { label: 'Incorrect/Visual Display in Simulation', value: 'simulation-visual-bug' },
  { label: 'Simulation Performance Issue', value: 'simulation-performance-issue' },
  { label: 'Simulation Crash/Freeze', value: 'simulation-crash-freeze' },
  { label: 'Other (Simulation Related)', value: 'simulation-other' },
];

  const handleChatPress = () => {
    setIsChatVisible(true);
  };

  const handleCloseChat = () => {
    setIsChatVisible(false);
  };

  return (
    <PaperProvider theme={customTheme}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.innerContainer}
          keyboardShouldPersistTaps="handled"
        >
          <Text variant="headlineMedium" style={styles.title}>
            Report a Simulation Issue
          </Text>
          <Text style={styles.subtitle}>
            Please select the type of issue and provide a detailed description of the problem within the simulation.
          </Text>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Details</Text>
          </View>
          <View style={styles.card}>
            <View style={styles.userInfoRow}>
              <Text style={styles.userInfoLabel}>Name:</Text>
              <Text style={styles.userInfoValue}>
                {currentUser?.userName || 'Guest User'}
              </Text>
            </View>
            <View style={styles.userInfoRow}>
              <Text style={styles.userInfoLabel}>Email:</Text>
              <Text style={styles.userInfoValue}>
                {currentUser?.email || 'guest@example.com'}
              </Text>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Issue Type</Text>
          </View>
          <Controller
            control={control}
            name="issueType"
            rules={{ required: 'Please select an issue type' }}
            render={({ field: { onChange, value } }) => (
              <View style={styles.radioGroupContainer}>
                <RadioButton.Group onValueChange={onChange} value={value}>
                  {issueCategories.map((category, index) => (
                    <TouchableOpacity
                      key={category.value}
                      onPress={() => {
                        onChange(category.value);
                      }}
                      style={[
                        styles.radioItemTouchable,
                        index === 0 ? styles.radioItemTouchableFirst : null,
                        index === issueCategories.length - 1 ? styles.radioItemTouchableLast : null,
                      ]}
                    >
                      <RadioButton.Item
                        label={category.label}
                        value={category.value}
                        mode="android"
                        labelStyle={styles.radioLabel}
                        position={'trailing'} // Explicitly set to 'trailing' for LTR
                        color={theme.colors.primary}
                        uncheckedColor={theme.colors.onSurfaceVariant}
                        style={styles.radioItem}
                      />
                    </TouchableOpacity>
                  ))}
                </RadioButton.Group>
                {errors.issueType && (
                  <Text style={styles.errorText}>{errors.issueType.message}</Text>
                )}
              </View>
            )}
          />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Description</Text>
          </View>
          <Controller
            control={control}
            name="description"
            rules={{ required: 'Please describe the issue' }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Describe the simulation issue in detail"
                mode="outlined"
                multiline
                numberOfLines={6}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={!!errors.description}
                style={styles.input}
                outlineColor={errors.description ? theme.colors.error : theme.colors.outline}
                activeOutlineColor={theme.colors.primary}
                selectionColor={theme.colors.primary}
              />
            )}
          />
          {errors.description && <Text style={styles.errorText}>{errors.description.message}</Text>}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Add Screenshot (Optional)</Text>
          </View>
          <TouchableOpacity style={styles.imageUploadButton} activeOpacity={0.7} onPress={pickImage}>
            <Icon name="camera-plus-outline" size={30} color={theme.colors.onSurfaceVariant} />
            <Text style={styles.imageUploadText}>
              Tap to add photos
            </Text>
          </TouchableOpacity>

          {pickedImages.length > 0 && (
            <ScrollView horizontal style={styles.imageScrollView}>
              {pickedImages.map((uri, index) => (
                <View key={index} style={styles.thumbnailContainer}>
                  <Image source={{ uri }} style={styles.thumbnail} />
                  <TouchableOpacity
                    style={styles.deleteImageButton}
                    onPress={() => removeImage(uri)}
                  >
                    <Icon name="close-circle" size={24} color="red" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}

          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            icon={"send"} // Always 'send' icon, which is typically right-aligned for LTR
            style={styles.button}
            labelStyle={styles.buttonLabel}
          >
            Submit Report
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </PaperProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: customTheme.colors.background,
  },
  innerContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    marginBottom: 8,
    textAlign: 'center',
    fontWeight: '700',
    color: customTheme.colors.text,
    fontSize: 28,
  },
  subtitle: {
    textAlign: 'center',
    color: customTheme.colors.onSurfaceVariant,
    marginBottom: 30,
    fontSize: 15,
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  sectionHeader: {
    marginTop: 25,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: customTheme.colors.outline,
    paddingBottom: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: customTheme.colors.onSurface,
    textAlign: 'left', // Ensured left alignment
  },
  card: {
    backgroundColor: customTheme.colors.surface,
    borderRadius: customTheme.roundness,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
    borderColor: customTheme.colors.outline,
    borderWidth: 1,
  },
  userInfoRow: {
    flexDirection: 'row', // Ensured LTR layout
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  userInfoLabel: {
    fontWeight: '600',
    color: customTheme.colors.onSurface,
    fontSize: 14,
  },
  userInfoValue: {
    fontSize: 15,
    color: customTheme.colors.text,
    textAlign: 'left', // Ensured left alignment
  },
  radioGroupContainer: {
    backgroundColor: customTheme.colors.surface,
    borderRadius: customTheme.roundness,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderColor: customTheme.colors.outline,
    borderWidth: 1,
  },
  radioItemTouchable: {
    backgroundColor: customTheme.colors.surface,
    paddingVertical: 0,
    borderBottomWidth: 1,
    borderBottomColor: customTheme.colors.outline,
  },
  radioItemTouchableFirst: {
    borderTopLeftRadius: customTheme.roundness,
    borderTopRightRadius: customTheme.roundness,
    borderTopWidth: 0,
  },
  radioItemTouchableLast: {
    borderBottomLeftRadius: customTheme.roundness,
    borderBottomRightRadius: customTheme.roundness,
    borderBottomWidth: 0,
  },
  radioItem: {
    flexDirection: 'row', // Ensured LTR layout
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  radioLabel: {
    fontSize: 16,
    color: customTheme.colors.text,
    flex: 1,
    textAlign: 'left', // Ensured left alignment
  },
  input: {
    marginBottom: 20,
    backgroundColor: customTheme.colors.surface,
    textAlign: 'left', // Ensured left alignment for TextInput
  },
  errorText: {
    color: customTheme.colors.error,
    marginTop: -10,
    marginBottom: 10,
    textAlign: 'left', // Ensured left alignment
    fontSize: 13,
    marginHorizontal: 16,
  },
  imageUploadButton: {
    height: 100,
    borderRadius: customTheme.roundness,
    borderWidth: 2,
    borderColor: customTheme.colors.onSurfaceVariant,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: customTheme.colors.background,
    opacity: 0.8,
  },
  imageUploadText: {
    marginTop: 8,
    color: customTheme.colors.onSurfaceVariant,
    fontSize: 14,
    fontWeight: '500',
  },
  imageScrollView: {
    marginBottom: 20,
    paddingVertical: 10,
    paddingHorizontal: 5,
  },
  thumbnailContainer: {
    position: 'relative',
    marginHorizontal: 5,
    flexDirection: 'row', // Ensured LTR layout
  },
  thumbnail: {
    height: 80,
    width: 80,
    borderRadius: customTheme.roundness - 2,
    resizeMode: 'cover',
  },
  deleteImageButton: {
    position: 'absolute',
    top: -5,
    right: -5, // Ensured consistent position for LTR
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  button: {
    marginTop: 10,
    paddingVertical: 8,
    borderRadius: customTheme.roundness,
    backgroundColor: customTheme.colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  },
  buttonLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  buttonContent: {
    height: 55,
    flexDirection: 'row', // Ensured LTR layout
  },
  viewComplaintsButton: {
    marginTop: 10,
    marginBottom: 20,
    borderColor: customTheme.colors.primary,
    borderWidth: 1,
    borderRadius: customTheme.roundness,
    paddingVertical: 8,
  },
  viewComplaintsButtonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: customTheme.colors.primary,
  },
  chatButton: {
    position: 'absolute',
    bottom: 30,
    right: 20, // Ensured consistent position for LTR
    backgroundColor: '#007bff',
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  chatButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    height: '70%',
    backgroundColor: 'white',
    borderRadius: 10,
    overflow: 'hidden',
  },
});

export default ReportIssueScreen;