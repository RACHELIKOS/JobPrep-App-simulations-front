import React, { useRef, useEffect, useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Switch, Image, I18nManager, // ייבוא I18nManager
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import socketService, { ChatMessage, UserStatus } from "../../api/chatApi";
import { useSelector } from 'react-redux';
import { RootState } from "@/api/store";
import { useNavigation, useLocalSearchParams, router } from 'expo-router';

// הגדרת Props עבור ChatScreen
interface ChatScreenProps {
  onClose: () => void; // פונקציה לסגירת הצ'אט (תועבר מהמודאל)
  simulationId: string;
}

// זו ההגדרה היחידה של קומפוננטת ChatScreen
const ChatScreen: React.FC<ChatScreenProps> = ({ onClose }) => {
  // const simulationId = "68220df3a535299364700ad5";
  // const myType: "user" | "expert" = "user";
  const params = useLocalSearchParams();
  const simulationId = params.simulationId as string;
  console.log("simulationId:", simulationId);

  // Fetch userId, role, and token from Redux
  const currentUser = useSelector((state: RootState) => state.user.currentUser);
  console.log(currentUser);

  const userId = currentUser?._id;
  console.log(userId);
  const role = currentUser?.role as "user" | "expert" | "admin" | undefined;

  const token = useSelector((state: RootState) => state.user?.token);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [myStatus, setMyStatus] = useState<UserStatus>({
    id: userId || "",
    isOnline: true,
  });
  const [otherStatus, setOtherStatus] = useState<UserStatus>({
    id: "expert1",
    name: "המחקר",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    isOnline: true,
  });

  // Reference for FlatList to scroll to the bottom
  const flatListRef = useRef<FlatList>(null);

  const socketHandlers = {
    onNewMessage: (newMessage: ChatMessage) => {
      console.log("הודעה חדשה התקבלה בהצלחה:", newMessage);
      setMessages((prev) => {
        const newMessages = [...prev, newMessage];
        // Scroll to the bottom when a new message is added
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 0);
        return newMessages;
      });
    },
    onHistory: (history: ChatMessage[]) => {
      console.log("היסטוריית הודעות התקבלה בהצלחה:", history);
      setMessages(history); // Keep chronological order (oldest at top, newest at bottom)
      // Scroll to the bottom after loading history
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 0);
    },
    onStatusChange: (statusUpdate: UserStatus) => {
      console.log("עדכון סטטוס התקבל בהצלחה:", statusUpdate);
      if (statusUpdate.id === myStatus.id) setMyStatus(statusUpdate);
      else if (statusUpdate.id === otherStatus.id) setOtherStatus(statusUpdate);
    },
    onSystemMessage: (systemMessage: { message: string; simulationId: string; sender: string; timestamp: string }) => {
      console.log("הודעת מערכת התקבלה בהצלחה:", systemMessage);
      setMessages((prev: any) => {
        const newMessages = [...prev, {
          simulationId,
          senderId: "system",
          senderType: "system",
          content: systemMessage.message,
          timestamp: systemMessage.timestamp,
        }];
        // Scroll to the bottom when a system message is added
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 0);
        return newMessages;
      });
    },
    onError: (error: any) => {
      console.error("שגיאה בהתחברות לשרת, פעולה נכשלה:", error);
      setErrorMessage("שגיאה בהתחברות לשרת: " + (error.message || "לא ידוע"));
      setIsConnected(false);
    },
    onConnect: () => {
      console.log("חיבור לשרת הצליח");
      setIsConnected(true);
      socketService.requestHistory(simulationId);
    },
    onDisconnect: () => {
      console.log("ניתוק מהשרת התבצע");
      setIsConnected(false);
    },
  };

  useEffect(() => {
    if (!userId || !token) {
      console.error("חסרים נתונים חיוניים, חיבור נכשל:", { userId, role, token });
      setErrorMessage("אנא התחבר.");
      return;
    }
    console.log("מתחבר לשרת עם:", { simulationId, userId, role, token });

    try {
      socketService.connect(simulationId, userId, role, token, socketHandlers);
      console.log("פעולת חיבור לשרת התחילה בהצלחה");
    } catch (error: any) {
      console.error("פעולת חיבור לשרת נכשלה:", error);
      setErrorMessage("שגיאה בהתחברות לשרת: " + (error.message || "לא ידוע"));
    }

    return () => {
      try {
        socketService.sendStatusUpdate({ ...myStatus, isOnline: false });
        console.log("עדכון סטטוס לא מקוון נשלח בהצלחה");
      } catch (error: any) {
        console.error("שליחת עדכון סטטוס לא מקוון נכשלה:", error);
      }
      socketService.disconnect();
      console.log("פעולת ניתוק מהשרת התבצעה");
    };
  }, [userId, role, token, simulationId]);

  const sendMessage = async () => {
    if (inputText.trim() === "") {
      console.warn("ניסיון לשלוח הודעה ריקה, פעולה נכשלה");
      setErrorMessage("אי אפשר לשלוח הודעה ריקה.");
      return;
    }
    if (!isConnected) {
      console.warn("אין חיבור לשרת, שליחת הודעה נכשלה");
      setErrorMessage("אין חיבור לשרת. אנא נסה שוב.");
      return;
    }
    try {
      const message: ChatMessage = {
        simulationId,
        senderId: userId!,
        senderType: role!, // Add explicit admin case
        content: inputText,
      };
      setInputText("");
      console.log("שולח הודעה:", message);
      const success = await socketService.sendMessage(message);
      console.log(`שליחת הודעה ${success ? "הצליחה" : "נכשלה"}`, { success });

      // Clear the input text regardless of success
      console.log("תיבת הטקסט רוקנה לאחר שליחת הודעה");

      if (success) {
        setErrorMessage(null);
        // Scroll to the bottom after sending a message
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 0);
      } else {
        setErrorMessage("שליחת ההודעה נכשלה.");
      }
    } catch (error: any) {
      console.error("שגיאה בשליחת הודעה, פעולה נכשלה:", error);
      setErrorMessage("שליחת ההודעה נכשלה: " + (error.message || "לא ידוע"));
      // Clear the input text even on error
      setInputText("");
      console.log("תיבת הטקסט רוקנה לאחר שגיאה בשליחת הודעה");
    }
  };

  const toggleOnline = (value: boolean) => {
    if (!isConnected) {
      console.warn("אין חיבור לשרת, עדכון סטטוס נכשל");
      setErrorMessage("אין חיבור לשרת. לא ניתן לעדכן סטטוס.");
      return;
    }
    const updatedStatus = { ...myStatus, isOnline: value };
    try {
      socketService.sendStatusUpdate(updatedStatus);
      console.log(`עדכון סטטוס ל-${value ? "מקוון" : "לא מקוון"} הצליח`);
      setMyStatus(updatedStatus);
      setErrorMessage(null);
    } catch (error: any) {
      console.error("שגיאה בעדכון סטטוס, פעולה נכשלה:", error);
      setErrorMessage("עדכון הסטטוס לא הצליח: " + (error.message || "לא ידוע"));
    }
  };

  const retryConnection = () => {
    setMessages([]);
    setErrorMessage(null);
    if (userId && role && token) {
      console.log("מנסה להתחבר מחדש...");
      try {
        socketService.connect(simulationId, userId, role, token, socketHandlers);
        console.log("פעולת חיבור מחדש התחילה בהצלחה");
      } catch (error: any) {
        console.error("פעולת חיבור מחדש נכשלה:", error);
        setErrorMessage("שגיאה בהתחברות מחדש: " + (error.message || "לא ידוע"));
      }
    } else {
      console.error("חסרים נתונים חיוניים לחיבור מחדש, פעולה נכשלה");
      setErrorMessage("חסרים נתונים חיוניים. אנא התחבר מחדש.");
    }
  };

  const renderItem = ({ item, index }: { item: ChatMessage; index: number }) => {
    if (item.senderType === "system") {
      return (
        <View style={styles.systemMessageContainer}>
          <Text style={styles.systemMessage}>{item.content}</Text>
        </View>
      );
    }

    const isMe = item.senderId === userId;
    const prevMessage = messages[index - 1];
    const isDifferentSender = !prevMessage || prevMessage.senderId !== item.senderId;
    return (
      <View
        style={[
          styles.messageRow,
          isMe ? styles.myContainer : styles.otherContainer,
          { marginTop: isDifferentSender ? 20 : 6 },
        ]}
      >
        <View style={[styles.messageBubble, isMe ? styles.myMessage : styles.otherMessage]}>
          <Text style={styles.messageText}>{item.content}</Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={80}
    >
      {/* כפתור ה-X לסגירה */}
      <TouchableOpacity onPress={onClose} style={styles.closeButton}>
        <Icon name="close-circle" size={30} color="#333" />
      </TouchableOpacity>

      <View style={styles.topBar}>
        <View style={styles.statusInline}>
          <Text style={styles.statusText}>{myStatus.isOnline ? "פעיל" : "לא מקוון"}</Text>
          <Switch value={myStatus.isOnline} onValueChange={toggleOnline} />
        </View>
        {/* <View style={styles.expertInfo}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: otherStatus.avatar }} style={styles.avatar} />
            <View
              style={[
                styles.onlineIndicator,
                { backgroundColor: otherStatus.isOnline ? "#90EE90" : "#fff" },
              ]}
            />
          </View>
          <Text style={styles.statusName}>{otherStatus.name}</Text>
        </View> */}
        {!isConnected && (
          <View style={styles.connectionStatusContainer}>
            <Text style={styles.connectionStatus}>אין חיבור לשרת</Text>
            <TouchableOpacity onPress={retryConnection} style={styles.retryButton}>
              <Icon name="refresh" size={24} color="#666" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(_, i) => i.toString()}
        renderItem={renderItem}
        contentContainerStyle={[styles.messageList, { flexGrow: 1 }]}
        style={{ flex: 1 }}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
      />

      {errorMessage && (
        <View style={styles.errorBox}>
          <View style={{ flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <TouchableOpacity onPress={() => setErrorMessage(null)}>
              <Icon name="close" size={20} color="#cc0000" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.inputBar}>
        <TouchableOpacity onPress={sendMessage} style={styles.sendButton}>
          {/* שיניתי את סיבוב האייקון כאן כדי להתאים לכיווניות העברית */}
          <Icon name="send" size={24} color="#007AFF" style={{ transform: [{ rotate: I18nManager.isRTL ? "0deg" : "180deg" }] }} />
        </TouchableOpacity>
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder="כתוב הודעה..."
          style={styles.input}
          textAlign={I18nManager.isRTL ? "right" : "left"} // יישור טקסט לפי כיווניות
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    writingDirection: "rtl", // חשוב להגדיר כאן RTL עבור כל המכולה
  },
  // סגנון חדש לכפתור ה-X
  closeButton: {
    position: "absolute",
    // מיקום הכפתור - בצד שמאל למעלה ב-RTL, ימין למעלה ב-LTR
    ...(I18nManager.isRTL ? { left: 10 } : { right: 10 }),
    top: 10,
    zIndex: 10, // ודא שהוא מעל כל שאר הרכיבים
    backgroundColor: "white",
    borderRadius: 15,
    padding: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  messageList: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    paddingTop: 60, // הוספתי ריפוד עליון כדי שההודעות לא יוסתרו ע"י ה-topBar וכפתור ה-X
  },
  messageRow: {
    flexDirection: "row",
    marginVertical: 2,
    alignItems: "flex-start",
  },
  myContainer: {
    justifyContent: "flex-start",
  },
  otherContainer: {
    justifyContent: "flex-end",
  },
  messageBubble: {
    maxWidth: "70%",
    borderRadius: 15,
    padding: 10,
    position: "relative",
  },
  myMessage: {
    backgroundColor: "#dcf8c6",
    marginRight: 40,
  },
  otherMessage: {
    backgroundColor: "#f1f0f0",
    marginLeft: 40,
  },
  messageText: {
    fontSize: 16,
  },
  systemMessageContainer: {
    alignItems: "center",
    marginVertical: 10,
  },
  systemMessage: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  inputBar: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: "#f1f0f0",
    fontSize: 16,
    marginRight: 10, // שיניתי ל-marginRight ב-RTL
    marginLeft: 0,
    textAlign: "right", // יישור טקסט לשדה הקלט
  },
  sendButton: {
    padding: 5,
    // מיקום כפתור השליחה - בשמאל ב-RTL, ימין ב-LTR
    ...(I18nManager.isRTL ? { marginLeft: 0 } : { marginRight: 0 }),
  },
  // הסרתי את ההגדרה הכפולה של sendButton, השארתי רק את זו עם הלוגיקה של RTL
  // sendButton: {
  //   padding: 5,
  // },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
    // שינוי כיוון השורה ב-topBar כדי להתאים ל-RTL
    // flexDirection: I18nManager.isRTL ? "row-reverse" : "row",
    paddingTop: Platform.OS === 'android' ? 10 : 40, // התאמה לאנדרואיד/iOS עבור כפתור ה-X
  },
  statusInline: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  expertInfo: {
    flexDirection: "row-reverse",
    // alignItems: "center", // קומה זו היתה מודעת והיא לא תורמת
  },
  avatarContainer: {
    position: "relative",
    marginRight: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0, // שיניתי ל-right ב-RTL
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "black",
  },
  statusName: {
    fontWeight: "bold",
    fontSize: 18,
    marginRight: 6,
  },
  statusText: {
    fontSize: 16,
    color: "#666",
  },
  errorBox: {
    backgroundColor: "#ffe6e6",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ffcccc",
  },
  errorText: {
    color: "#cc0000",
    fontSize: 14,
    textAlign: "center",
  },
  connectionStatusContainer: {
    alignItems: "center",
    marginTop: 5,
  },
  connectionStatus: {
    fontSize: 12,
    color: "#cc0000",
    textAlign: "center",
  },
  retryButton: {
    padding: 5,
    marginTop: 5,
  },
});

export default ChatScreen;