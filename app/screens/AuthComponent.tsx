
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Dimensions, Alert, FlatList
} from 'react-native';
import { AntDesign, Feather, Entypo } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'expo-router';

import { loginUser, registerUser, oauthLogin } from '../../api/redux/services/authApi';
import { fetchAllCategories, Category } from '../../api/redux/services/CategoryServer';
import { logInUser } from '@/api/redux/thunks/userThunk';
import { AuthUser, ExpertAvailability, User, Expert, LoginRequest } from '../../types/types';
import { AppDispatch } from '../../api/store';
import { validateEmail, validatePassword, validatePhoneNumber } from "../../types/navigation"

const { width, height } = Dimensions.get('window');


import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import * as AuthSession from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();


type FormData = {
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  firstName: string;
  lastName: string;
  linkedinUrl: string;
  professionalFields: string[];
  availability: ExpertAvailability[];
  yearsOfExperience: number;
  profilPicture?: string;

};

const LoginForm = () => {


  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    firstName: '',
    lastName: '',
    linkedinUrl: '',
    professionalFields: [],
    availability: [],
    yearsOfExperience: 0,
    profilPicture: "",

  });
  const [showPassword, setShowPassword] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'linkedin' | 'email_login' | 'email_register' | null>(null);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'user' | 'expert' | 'admin'>('user');
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  // const currentUser = useSelector((state: RootState) => state.user.currentUser);
  const router = useRouter();

  const dispatch = useDispatch<AppDispatch>();

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: '387947160212-n3s7nbm5a7t86qgnd2rtbk8rb93lro80.apps.googleusercontent.com',
    androidClientId: '387947160212-0vvou1770po2bi96hhvh062e1qh1aben.apps.googleusercontent.com',
    scopes: ['profile', 'email'],
  });

  const isAuthSessionActive = useRef(false);

  useEffect(() => {
    // Corrected: Removed useProxy as it's no longer a valid option in newer Expo SDKs.
    // Expo will automatically handle proxying for Expo Go, or you define a scheme for standalone apps.
    const redirectUri = AuthSession.makeRedirectUri({
      // If building a standalone app with a custom scheme (e.g., 'myexpertapp'), uncomment and set:
      // scheme: 'myexpertapp',
      // If running on web, it will likely be http://localhost:19006 (no need for scheme here)
    });
    console.log('--- Generated Redirect URI for Google Sign-In ---');
    console.log(redirectUri);
    console.log('--- Please add this URI exactly as it appears above to "Authorized redirect URIs" in your Google Cloud Console for the Web application client ID. ---');
  }, []);

  const handleGoogleSignIn = async () => {
    if (loadingProvider === 'google' || isAuthSessionActive.current) {
      console.warn('Google AuthSession is already active or loading, preventing multiple calls.');
      return;
    }

    setLoadingProvider('google');
    isAuthSessionActive.current = true;

    try {
      await promptAsync();
    } catch (error) {
      console.error('Error initiating Google sign-in:', error);
      Alert.alert('Google Sign-In Error', 'Could not initiate Google sign-in. Please try again.');
      setLoadingProvider(null);
      isAuthSessionActive.current = false;
    }
  };

  useEffect(() => {
    if (response) {
      if (response.type === 'success') {
        const { authentication } = response;
        if (authentication?.idToken) {
          console.log('Google ID Token:', authentication.idToken);
          // Pass the selectedRole here
          fetchGoogleUserInfo(authentication.idToken, selectedRole);
        } else {
          Alert.alert('Google Sign-In Error', 'No ID token received from Google.');
          setLoadingProvider(null);
          isAuthSessionActive.current = false;
        }
      } else if (response.type === 'cancel') {
        Alert.alert('Google Sign-In', 'Google sign-in cancelled.');
        setLoadingProvider(null);
        isAuthSessionActive.current = false;
      } else if (response.type === 'error') {
        console.error('Google Sign-In Error Response:', response);
        Alert.alert('Google Sign-In Error', 'An error occurred during Google sign-in. Please try again.');
        setLoadingProvider(null);
        isAuthSessionActive.current = false;
      }
    }
  }, [response, selectedRole]); // Add selectedRole to dependencies

  // Modified fetchGoogleUserInfo to accept role
  const fetchGoogleUserInfo = async (idToken: string, role: 'user' | 'expert' | 'admin') => {
    try {
      // Send the idToken to your server (oauthLogin) to get user details from the server
      const authResponse = await oauthLogin({ credential: idToken }); // Removed role from the request
      // Expect response from server: { user, token }
      if (!authResponse || !authResponse.user || !authResponse.token) {
        throw new Error('Invalid server response for Google login.');
      }
      // Split first and last name from the server (userName or full_name)
      let firstName = '';
      let lastName = '';
      if (
        'full_name' in authResponse.user &&
        typeof authResponse.user.full_name === 'string' &&
        authResponse.user.full_name
      ) {
        const parts = (authResponse.user.full_name as string).split(' ');
        firstName = parts[0] || '';
        lastName = parts.slice(1).join(' ') || '';
      } else if (authResponse.user.userName) {
        const parts = authResponse.user.userName.split(' ');
        firstName = parts[0] || '';
        lastName = parts.slice(1).join(' ') || '';
      }
      const userState: User = {
        _id: authResponse.user._id || '',
        userName: `${firstName} ${lastName}`,
        email: authResponse.user.email,
        phone: authResponse.user.phone || '',
        phone_number: authResponse.user.phone || '',
        role: authResponse.user.role || 'user',
      };
      dispatch(logInUser(userState, authResponse.token));
      console.log('Google login (via backend) successful, userState:', userState);
      Alert.alert('Success', 'Logged in with Google successfully!');
      resetForm();
      console.log('Trying to navigate to home page with router.replace("/")');
      console.log('router object:', router);
      try {
        router.replace('/');
        console.log('router.replace("/") called successfully');
      } catch (navErr) {
        console.error('Error in router.replace("/"):', navErr);
      }
    } catch (error: any) {
      console.error('Error fetching Google user info from backend:', error);
      Alert.alert('Google Sign-In Error', error.message || 'Failed to retrieve user information from server.');
    } finally {
      setLoadingProvider(null);
      isAuthSessionActive.current = false;
    }
  };


  const handleChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };


  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      firstName: '',
      lastName: '',
      linkedinUrl: '',
      professionalFields: [],
      availability: [],
      yearsOfExperience: 0,
      profilPicture: "",

    });
    setShowPassword(false);
    setLoadingProvider(null);
    setCategories([]);
    setCategoriesError(null);
  };

  const handleAuth = async () => {
    const { email, password, confirmPassword, phone, firstName, lastName, linkedinUrl, professionalFields, availability, yearsOfExperience } = formData;
    if (!email || !validateEmail(email)) {
      Alert.alert('Email Error', 'Please enter a valid email address');
      return;
    }

    // Password check
    if (!password || !validatePassword(password)) {
      Alert.alert('Password Error', 'Password must contain 7-15 characters, letters, and numbers');
      return;
    }

    if (!selectedRole) {
      Alert.alert('Missing Details', 'Please select a role (User or Expert).');
      return;
    }

    if (isRegisterMode) {
      if (!confirmPassword || password !== confirmPassword) {
        Alert.alert('Password Confirmation Error', 'Passwords do not match or are missing.');
        return;
      }

      if (!firstName || !lastName) {
        Alert.alert('Missing Details', 'Please fill in first name and last name.');
        return;
      }

      // if (selectedRole === 'user' || selectedRole === 'admin') {
        if (!phone || !validatePhoneNumber(phone)) {
          Alert.alert('Phone Error', 'Please enter a valid phone number (10 digits)');

        // }
      } else if (selectedRole === 'expert') {
        if ( !linkedinUrl || yearsOfExperience === 0) {
          Alert.alert('Missing Details', 'Please fill in all expert registration fields including LinkedIn, professional fields, and years of experience.');
          return;
        }
      }
    }

    setLoadingProvider(isRegisterMode ? 'email_register' : 'email_login');

    try {
      let authResponse: any;
      if (isRegisterMode) {
        if (selectedRole === 'expert') {
          const expertPayload: Expert = {
            firstName,
            lastName,
            email,
            password,
            phone,
            phone_number: phone,
            linkedinUrl,
            professionalFields,
            availability: [],
            profilPicture: formData.profilPicture || '',
            yearsOfExperience: Number(yearsOfExperience),
            documents: [],
            documentsUsageApproved: false,
            avgRate: 0
          };
          authResponse = await registerUser(expertPayload);
          if (!authResponse) {
            throw new Error('Invalid server response');
          }
          console.log('Server Response:', authResponse);

          dispatch(logInUser({
            ...authResponse,
          }, authResponse.token));

          Alert.alert('Success', 'Registration completed successfully!');
          resetForm();
        } else {
          const userPayload: User = {
            userName: ` ${firstName} ${lastName}`,
            email,
            password,
            phone,
            phone_number: phone
          };
          authResponse = await registerUser(userPayload);
        }
      } else {
        const loginPayload: LoginRequest = {
          email,
          password,
          role: selectedRole,
        };
        console.log('Login Payload:', loginPayload);
        authResponse = await loginUser(loginPayload);
      }

      const token = authResponse?.token;
      let userData: AuthUser | any = authResponse?.expert != null ? authResponse?.expert : authResponse?.user;
      console.log('Auth Response:', authResponse);
      if (!userData || !token) {
        console.log('Missing user data or token', userData._id);
      }
      if (selectedRole === 'expert')
        userData = { ...userData, role: 'expert' };
      console.log("role:", selectedRole);

      dispatch(logInUser(userData, token));
      Alert.alert('Success', ` ${isRegisterMode ? 'Registration' : 'Login'} completed successfully!`);
      resetForm();
      router.push('/');
    } catch (error: any) {
      console.error('Auth Error:', error.details || error.message);
      Alert.alert(
        'Authentication Error',
        error.message +" , "+ error.details|| 'An error occurred. Please try again.'
      );
    } finally {
      setLoadingProvider(null);
    }
  };


  const handleLinkedInSignIn = () => {
    console.log('handleLinkedInSignIn');
    Alert.alert('handleLinkedInSignIn');
  };



  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>{isRegisterMode ? 'Register' : 'Login'}</Text>

        {/* Role selection always visible */}
        <View style={styles.roleSelectionContainer}>
          <TouchableOpacity
            style={[styles.roleButton, selectedRole === 'user' && styles.selectedRoleButton]}
            onPress={() => setSelectedRole('user')}
          >
            <Text style={[styles.roleButtonText, selectedRole === 'user' && styles.selectedRoleButtonText]}>User</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleButton, selectedRole === 'expert' && styles.selectedRoleButton]}
            onPress={() => setSelectedRole('expert')}
          >
            <Text style={[styles.roleButtonText, selectedRole === 'expert' && styles.selectedRoleButtonText]}>Expert</Text>
          </TouchableOpacity>

        </View>

        <View style={styles.view}>
          {isRegisterMode && (
            <>
              <TextInput
                style={styles.input}
                placeholder="First Name"
                placeholderTextColor="#888"
                value={formData.firstName}
                onChangeText={(text) => handleChange('firstName', text)}
                autoCapitalize="words"
              />
              <TextInput
                style={styles.input}
                placeholder="Last Name"
                placeholderTextColor="#888"
                value={formData.lastName}
                onChangeText={(text) => handleChange('lastName', text)}
                autoCapitalize="words"
              />
            </>
          )}

          <TextInput
            style={styles.input}
            placeholder="Email Address"
            placeholderTextColor="#888"
            value={formData.email}
            onChangeText={(text) => handleChange('email', text)}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.inputPassword}
              placeholder="Password"
              placeholderTextColor="#888"
              value={formData.password}
              onChangeText={(text) => handleChange('password', text)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
              <Entypo name={showPassword ? "eye-with-line" : "eye"} size={20} color="#888" />
            </TouchableOpacity>
          </View>
          {!isRegisterMode && <TouchableOpacity
            onPress={() => router.push('/screens/ResetPasswordScreen')}
            style={{ marginTop: 10, alignSelf: 'center' }}
          >
            <Text style={{ color: '#f44336', textDecorationLine: 'underline' }}>
              Forgot Password?
            </Text>
          </TouchableOpacity>}
          {isRegisterMode && (
            <>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.inputPassword}
                  placeholder="Confirm Password"
                  placeholderTextColor="#888"
                  value={formData.confirmPassword}
                  onChangeText={(text) => handleChange('confirmPassword', text)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                  <Entypo name={showPassword ? "eye-with-line" : "eye"} size={20} color="#888" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Phone Number"
                placeholderTextColor="#888"
                value={formData.phone}
                onChangeText={(text) => handleChange('phone', text)}
                keyboardType="phone-pad"
              />

              {selectedRole === 'expert' && (
                <>
                  {/* Add profile picture URL field */}
                  <TextInput
                    style={styles.input}
                    placeholder="Profile Picture URL"
                    placeholderTextColor="#888"
                    value={formData.profilPicture}
                    onChangeText={(text) => handleChange('profilPicture', text)}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="LinkedIn URL"
                    placeholderTextColor="#888"
                    value={formData.linkedinUrl}
                    onChangeText={(text) => handleChange('linkedinUrl', text)}
                    autoCapitalize="none"
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Years of Experience"
                    placeholderTextColor="#888"
                    value={formData.yearsOfExperience > 0 ? String(formData.yearsOfExperience) : ''}
                    onChangeText={(text) => handleChange('yearsOfExperience', Number(text))}
                    keyboardType="numeric"
                  />

                </>
              )}
            </>
          )}
        </View>

        <TouchableOpacity
          onPress={handleAuth}
          style={[styles.authButton, loadingProvider && styles.disabledButton]}
          disabled={loadingProvider !== null}
        >
          {loadingProvider === 'email_login' || loadingProvider === 'email_register' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.authButtonText}>{isRegisterMode ? 'Register' : 'Login'}</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.orText}>OR</Text>

        <TouchableOpacity
          onPress={handleGoogleSignIn}
          style={[styles.socialButton, loadingProvider && styles.disabledButton]}
          disabled={loadingProvider !== null}
        >
          {loadingProvider === 'google' ? (
            <ActivityIndicator color="#f44336" />
          ) : (
            <>
              <AntDesign name="google" size={24} color="#f44336" />
              <Text style={styles.socialButtonText}>Sign In with Google</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLinkedInSignIn}
          style={[styles.socialButton, loadingProvider && styles.disabledButton]}
          disabled={loadingProvider !== null}
        >
          {loadingProvider === 'linkedin' ? (
            <ActivityIndicator color="#f44336" />
          ) : (
            <>
              <Feather name="linkedin" size={24} color="#f44336" />
              <Text style={styles.socialButtonText}>Sign In with LinkedIn</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setIsRegisterMode(!isRegisterMode);
            resetForm();
          }}
          style={styles.toggleModeButton}
        >
          <Text style={styles.toggleModeButtonText}>
            {isRegisterMode ? 'Already have an account? Log In' : 'Don\'t have an account? Register'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          By continuing to use, you agree to our Privacy Policy, Cookie Policy, and Terms of Use.

        </Text>
      </ScrollView>

    </View>

  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    paddingVertical: height * 0.08,
    paddingHorizontal: width * 0.05,
    alignItems: 'center',
  },
  title: {
    fontSize: width * 0.09,
    fontWeight: 'bold',
    marginBottom: height * 0.05,
    color: '#333',
  },
  view: {
    width: '100%',
    alignItems: 'center',
    marginBottom: height * 0.04,
  },
  input: {
    width: '90%',
    padding: width * 0.045,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 12,
    marginBottom: height * 0.015,
    backgroundColor: '#fff',
    textAlign: 'left', // Changed from 'right' to 'left'
  },
  passwordContainer: {
    width: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginBottom: height * 0.015,
  },
  inputPassword: {
    flex: 1,
    padding: width * 0.045,
    textAlign: 'left', // Changed from 'right' to 'left'
  },
  eyeIcon: {
    padding: width * 0.03,
  },
  authButton: {
    backgroundColor: '#f44336',
    padding: width * 0.045,
    borderRadius: 5,
    width: '90%',
    alignItems: 'center',
    marginBottom: height * 0.02,
  },
  authButtonText: {
    color: '#fff',
    fontSize: width * 0.05,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  orText: {
    fontSize: width * 0.04,
    color: '#888',
    marginVertical: height * 0.02,
  },
  socialButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: width * 0.045,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 0,
    width: '90%',
    marginBottom: height * 0.015,
    backgroundColor: '#fff',
  },
  socialButtonText: {
    marginLeft: width * 0.03,
    fontSize: width * 0.05,
    color: '#333',
  },
  toggleModeButton: {
    marginTop: height * 0.03,
    marginBottom: height * 0.03,
  },
  toggleModeButtonText: {
    color: '#f44336',
    fontSize: width * 0.04,
    fontWeight: 'bold',
  },
  footerText: {
    fontSize: width * 0.03,
    color: '#888',
    textAlign: 'center',
    marginTop: height * 0.05,
    lineHeight: width * 0.045,
    width: '90%',
  },
  roleSelectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '90%',
    marginBottom: height * 0.03,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 0,
    overflow: 'hidden',
  },
  roleButton: {
    flex: 1,
    paddingVertical: height * 0.02,
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    borderRightWidth: 1,
    borderRightColor: '#ddd',
    borderRadius: 0,
  },
  roleButtonText: {
    fontSize: width * 0.04,
    color: '#555',
  },
  selectedRoleButton: {
    backgroundColor: '#f44336',
    borderColor: '#f44336',
  },
  selectedRoleButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  professionalFieldsContainer: {
    width: '90%',
    marginBottom: height * 0.015,
  },
  sectionTitle: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.01,
    textAlign: 'left', // Changed from 'right' to 'left'
  },
  fieldsDisplay: {
    paddingVertical: 5,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 5,
  },
  fieldChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: width * 0.02,
    paddingVertical: width * 0.015,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f44336',
    margin: 3,
    flex: 1,
    maxWidth: width * 0.30,
  },
  selectedFieldChip: {
    backgroundColor: '#f44336',
    borderColor: '#d32f2f',
  },
  fieldChipText: {
    color: '#f44336',
    fontSize: width * 0.03,
    textAlign: 'center',
    flex: 1,
  },
  selectedFieldChipText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  errorText: {
    color: '#cc0000',
    fontSize: width * 0.035,
    textAlign: 'center',
    marginBottom: height * 0.01,
  },
  emptyText: {
    color: '#888',
    fontSize: width * 0.035,
    textAlign: 'center',
    marginBottom: height * 0.01,
  },
});

export default LoginForm;