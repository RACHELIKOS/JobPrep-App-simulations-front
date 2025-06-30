import { AppDispatch } from "../../store";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { removeUser as removeUserAction, userIn as userInAction, setCurrentUser } from "../slices/userSlice";
import { Expert, AuthResponse, User } from "@/types/types";
import { GetUserById } from "../services/userService";

// יציאת משתמש
export const logoutUser = () => async (dispatch: AppDispatch) => {
  dispatch(removeUserAction());
  try {
    await AsyncStorage.multiRemove(['currentUser', 'userToken']);
    console.log("User and token removed from AsyncStorage.");
  } catch (error) {
    console.error("Failed to remove user from storage:", error);
  }
};

export const logInUser = (userData: User|Expert, token: string) => async (dispatch: AppDispatch) => {
  try {
    // וידוא שיש ID ושמירת כל הנתונים כולל ה-ID
    const userWithRole = {
      ...userData,
      _id: userData._id || "" // וידוא שה-ID נשמר
    };
    console.log("userWithRole", userData);

    // שמירה ב-Redux
    dispatch(userInAction({ user: userWithRole, token }));

    // שמירה ב-AsyncStorage
    await AsyncStorage.multiSet([
      ['currentUser', JSON.stringify(userWithRole)],
      ['userToken', token]
    ]);

    console.log("User saved successfully with ID:", userWithRole._id);

  } catch (error) {
    console.error("Failed to save user session:", error);
    throw error;
  }
};

// פונקציה לטעינת סשן משתמש מ-AsyncStorage
export const loadUserSession = () => async (dispatch: AppDispatch) => {
  try {
    const [[, userJson], [, token]] = await AsyncStorage.multiGet(['currentUser', 'userToken']);

    if (userJson && token) {
      const user: User | Expert = JSON.parse(userJson);
      // const user: UserState | Expert = JSON.parse(userJson);
      dispatch(userInAction({ user, token }));
      console.log("User session loaded from AsyncStorage.");
    } else {
      console.log("No complete user session found. Clearing partial data.");
      await AsyncStorage.multiRemove(['currentUser', 'userToken']);
      dispatch(removeUserAction());
    }
  } catch (error) {
    console.error("Failed to load user session:", error);
    dispatch(removeUserAction());
    // נקה AsyncStorage במקרה של שגיאה
    try {
      await AsyncStorage.multiRemove(['currentUser', 'userToken']);
    } catch (clearError) {
      console.error("Failed to clear corrupted storage:", clearError);
    }
  }
};
// פונקציה לטעינת משתמש (mock) אם תרצי