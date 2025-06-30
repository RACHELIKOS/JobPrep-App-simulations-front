import React from 'react';
import {
  View, StyleSheet, Alert, Platform, TouchableOpacity, ActivityIndicator, Text,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Feather, Ionicons } from '@expo/vector-icons'; // ייבוא Feather ו-Ionicons
import * as IntentLauncher from 'expo-intent-launcher';


interface PdfViewerWithDownloadProps {
  pdfUri: string;
}

export default function PdfViewerWithDownload({ pdfUri }: PdfViewerWithDownloadProps) {
  const formatPdfUri = (uri: string) => {
    if (!uri) return '';

    // אם זה base64
    if (uri.startsWith('data:application/pdf;base64,')) {
      return uri;
    }

    // אם זה URL רגיל
    return `https://docs.google.com/viewer?embedded=true&url=${encodeURIComponent(uri)}`;
  };

  if (Platform.OS === 'web') {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>הצגת PDF והורדה אינן נתמכות באופן מלא בגרסת ה - web  כרגע.</Text>
        <TouchableOpacity onPress={() => window.open(pdfUri, '_blank')}>
          <Text style={{ color: 'blue', marginTop: 10 }}>נסה לפתוח בחלון חדש</Text>
        </TouchableOpacity>
      </View>
    );
  } const handleDownload = async () => {
    try {
      if (!pdfUri || pdfUri.trim() === '') {
        Alert.alert('שגיאה', 'אין קישור קובץ PDF חוקי להורדה.');
        return;
      }

      // בדיקה אם מדובר ב-base64
      if (pdfUri.startsWith('data:application/pdf;base64,')) {
        const base64Data = pdfUri.split('base64,')[1];
        const fileName = 'document.pdf';
        const filePath = `${FileSystem.documentDirectory}${fileName}`;

        // המרה מ-base64 לקובץ
        try {
          await FileSystem.writeAsStringAsync(filePath, base64Data, {
            encoding: FileSystem.EncodingType.Base64,
          });

          // פתיחת דיאלוג השיתוף
          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(filePath, {
              mimeType: 'application/pdf',
              UTI: Platform.OS === 'ios' ? 'com.adobe.pdf' : undefined,
              dialogTitle: 'שתף או שמור PDF',
            });
          } else {
            Alert.alert(
              'הורדה הושלמה',
              'הקובץ נשמר בתיקיית האפליקציה אך שיתוף אינו זמין במכשיר זה.',
              [{ text: 'אישור' }]
            );
          }
        } catch (error) {
          console.error('Error saving base64 PDF:', error);
          Alert.alert('שגיאה', 'אירעה שגיאה בשמירת הקובץ.');
        }
        return;
      }

      const defaultFileName = 'document.pdf';
      let fileName = pdfUri.split('/').pop();
      if (!fileName || fileName.split('.').pop()?.toLowerCase() !== 'pdf') {
        fileName = defaultFileName;
      }

      Alert.alert('הורדה', 'מוריד את קובץ ה-PDF...');
      const downloadResult = await FileSystem.downloadAsync(
        pdfUri,
        FileSystem.documentDirectory + fileName
      );

      if (downloadResult.status === 200) {
        if (await Sharing.isAvailableAsync()) {
          Alert.alert(
            'הורדה הושלמה',
            'קובץ ה-PDF הורד. מה ברצונך לעשות?',
            [
              { text: 'ביטול', style: 'cancel' },
              {
                text: 'פתח',
                onPress: async () => {
                  try {
                    if (Platform.OS === 'android') {
                      const contentUri = await FileSystem.getContentUriAsync(downloadResult.uri);
                      await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
                        data: contentUri,
                        flags: 1,
                        type: 'application/pdf'
                      });
                    } else {
                      // ב-iOS נשתמש ב-Sharing כי זה יאפשר פתיחה באפליקציות PDF
                      await Sharing.shareAsync(downloadResult.uri, {
                        UTI: 'com.adobe.pdf',
                        mimeType: 'application/pdf'
                      });
                    }
                  } catch (error) {
                    console.error('Error opening PDF:', error);
                    Alert.alert('שגיאה', 'לא ניתן לפתוח את הקובץ. וודא שיש אפליקציה מתאימה במכשיר.');
                  }
                }
              },
              {
                text: 'שתף',
                onPress: async () => {
                  try {
                    await Sharing.shareAsync(downloadResult.uri, {
                      mimeType: 'application/pdf',
                      UTI: Platform.OS === 'ios' ? 'com.adobe.pdf' : undefined,
                      dialogTitle: 'שתף PDF'
                    });
                  } catch (shareError) {
                    console.error('Error sharing PDF:', shareError);
                    Alert.alert('שגיאת שיתוף', 'אירעה שגיאה בניסיון לשתף את הקובץ.');
                  }
                }
              }
            ]
          );
        } else {
          Alert.alert(
            'הורדה הושלמה',
            'קובץ ה-PDF הורד בהצלחה אך שיתוף ופתיחת קבצים אינם זמינים במכשיר זה.',
            [{ text: 'אישור' }]
          );
        }
      } else {
        console.error('Failed to download PDF:', downloadResult);
        Alert.alert('שגיאה',` נכשלה ההורדה: קוד סטטוס ${downloadResult.status}. ודא שהקישור תקין.`);
      }
    } catch (error) {
      console.error('Error during download/share:', error);
      Alert.alert('שגיאה', 'אירעה שגיאה במהלך ההורדה או השמירה.');
    }
  };

  const renderLoading = () => (
    <View style={styles.activityIndicatorContainer}>
      <ActivityIndicator size="large" color="#007bff" />
      <Text style={styles.loadingText}>טוען קובץ PDF...</Text>
    </View>
  );

  const renderError = (syntheticEvent: any) => {
    const nativeEvent = syntheticEvent?.nativeEvent;
    const errorMessage = nativeEvent?.description || nativeEvent?.url || 'פרטי שגיאה אינם זמינים.';

    console.error('WebView Error:', nativeEvent);

    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={50} color="#d32f2f" />
        <Text style={styles.errorText}>שגיאה בטעינת הקובץ.</Text>
        <Text style={styles.errorTextSmall}>{errorMessage}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleDownload} style={styles.downloadButton}>
          <Feather name="download" size={22} color="black" />
          <Text style={styles.downloadText}>הורד PDF</Text>
        </TouchableOpacity>
      </View>

      <WebView
        style={styles.webview}
        source={{ uri: formatPdfUri(pdfUri) }}
        originWhitelist={['*']}
        allowsFileAccessFromFileURLs={true}
        allowFileAccess={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        renderLoading={renderLoading}
        renderError={renderError}
        onError={renderError}
        scalesPageToFit={true}
        bounces={false}
        androidLayerType="hardware"
        onShouldStartLoadWithRequest={(request) => {
          return true; // מאפשר טעינה של כל סוגי התוכן
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 12,
    // backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3, // שימוש ב-gap אם נתמך (RN 0.71+)
    // paddingVertical: 8,
    // paddingHorizontal: 15,
    // borderRadius: 5,
    // backgroundColor: '#e0e0e0', // צבע רקע לכפתור ההורדה
  },
  downloadText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  webview: {
    flex: 1,
  },
  activityIndicatorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.9)',
    zIndex: 9,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 17,
    color: '#555',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: '#ffebee',
    padding: 15,
    zIndex: 9,
  },
  errorText: {
    fontSize: 19,
    color: '#c62828',
    marginTop: 12,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  errorTextSmall: {
    fontSize: 15,
    color: '#c62828',
    marginTop: 8,
    textAlign: 'center',
  },
});