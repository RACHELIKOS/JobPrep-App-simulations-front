import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { User, Expert } from "@/types/types"; // ודא שהנתיב ל-UserState נכון


export interface UserSliceState {
    currentUser: User | Expert | null;
    token: string | null;
}

// 2. הגדרת המצב ההתחלתי
const initialState: UserSliceState = {
    currentUser: null,
    token: null,
}

// 3. יצירת הסלייס באמצעות createSlice מ-Redux Toolkit
const userSlice = createSlice({
    name: 'userSlice', // שם הסלייס - משמש כשם ה-key ב-Redux store (לדוגמה: store.userSlice)
    initialState,       // המצב ההתחלתי של הסלייס
    reducers: {
        // רדוסר userIn: מעדכן את המצב כשהמשתמש מחובר
        // הוא מצפה ל-payload מסוג { user: UserState, token: string }
        userIn: (state, action: PayloadAction<{ user: User | Expert; token: string }>) => {
            console.log("User logged in. Payload:", action.payload);
            state.currentUser = action.payload.user; // שומר את אובייקט המשתמש
            state.token = action.payload.token;     // שומר את הטוקן
        },
        // רדוסר removeUser: מנקה את המצב כשהמשתמש מתנתק
        removeUser: (state) => {
            console.log("User logged out. Clearing state.");

            // ייצוא ה-actions שנוצרו אוטומטית על ידי createSlice
            state.currentUser = null;
            state.token = null;
        },
        // רדוסר setCurrentUser: מאפשר לעדכן רק את המשתמש (ללא טוקן)
        setCurrentUser: (state, action: PayloadAction<User | Expert>) => {
            state.currentUser = action.payload;
        },
    }
});

export const { userIn, removeUser, setCurrentUser } = userSlice.actions;
export default userSlice.reducer;
























// import { createSlice, PayloadAction } from "@reduxjs/toolkit";
// import { User, Expert } from "@/types/types"; // ודא שהנתיב ל-UserState נכון


// export interface UserSliceState {
//     currentUser: User | Expert | null;
//     token: string | null;
// }

// // 2. הגדרת המצב ההתחלתי
// const initialState: UserSliceState = {
//     currentUser: null,
//     token: null,
// }

// // 3. יצירת הסלייס באמצעות createSlice מ-Redux Toolkit
// const userSlice = createSlice({
//     name: 'userSlice', // שם הסלייס - משמש כשם ה-key ב-Redux store (לדוגמה: store.userSlice)
//     initialState,       // המצב ההתחלתי של הסלייס
//     reducers: {
//         // רדוסר userIn: מעדכן את המצב כשהמשתמש מחובר
//         // הוא מצפה ל-payload מסוג { user: UserState, token: string }
//         userIn: (state, action: PayloadAction<{ user: User | Expert; token: string }>) => {
//             console.log("User logged in. Payload:", action.payload);
//             state.currentUser = action.payload.user; // שומר את אובייקט המשתמש
//             state.token = action.payload.token;     // שומר את הטוקן
//         },
//         // רדוסר removeUser: מנקה את המצב כשהמשתמש מתנתק
//         removeUser: (state) => {
//             console.log("User logged out. Clearing state.");

//             // ייצוא ה-actions שנוצרו אוטומטית על ידי createSlice
//             state.currentUser = null;
//             state.token = null;
//         },
//         // רדוסר setCurrentUser: מאפשר לעדכן רק את המשתמש (ללא טוקן)
//         setCurrentUser: (state, action: PayloadAction<User | Expert>) => {
//             state.currentUser = action.payload;
//         },
//     }
// });

// export const { userIn, removeUser, setCurrentUser } = userSlice.actions;
// export default userSlice.reducer;