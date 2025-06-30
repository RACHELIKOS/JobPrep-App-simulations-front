import { Platform } from 'react-native';

export const WEB_CLAIENT_ID: string = "56452821033-qiscmk8bgkfrac8ks12fsmnujfv80fdq.apps.googleusercontent.com"
export const ANDROID_CLAIENT_ID: string = ""
export const IOS_CLAIENT_ID: string = ""
// export const baseUrl: string = "http://localhost:4000/api/"; // ודא ש-baseUrl מוגדר כראוי
export const baseUrl = Platform.select({
  android: 'http://10.0.2.2:4000/api/', // עבור אמולטור אנדרואיד
  ios: 'http://localhost:4000/api/',     // עבור אמולטור iOS
  web: 'http://localhost:4000/api/',     // עבור WEB
  default: 'http://localhost:4000/api/'
});

export const SERVERChat_URL = "http://10.0.2.2:4000";

// export const baseUrlissues = 'http://localhost:4000/api/complaints';
export const baseUrlissues = 'http://10.0.2.2:4000/api/complaints';