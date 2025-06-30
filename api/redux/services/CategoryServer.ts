import { baseUrl } from "../../../app/Key";
import axios, { AxiosResponse } from "axios";
import { Alert } from 'react-native'; // אם אתה משתמש ב-Alert מחוץ לקומפוננטה

export interface Category {
  _id: string;
  name: string;
  // הוסף כאן שדות נוספים מה-schema של simulationCategory שלך, אם יש
}

/**
 * פונקציה לשליפת **כל** הקטגוריות מה-backend.
 * היא מבצעת קריאת רשת יחידה ומחזירה Promise של מערך Category.
 */
export const fetchAllCategories = async (): Promise<Category[]> => {
    try {
        const response: AxiosResponse<{ categories: Category[] }> = await axios.get(`${baseUrl}simulationCategory/getAllCategories`);
        // חשוב! כאן אנו מחזירים רק את הנתונים הרלוונטיים (מערך הקטגוריות)
        return response.data.categories;
    } catch (error: any) {
        console.error("שגיאה באחזור כל הקטגוריות:", error.response?.data || error.message);
        // ניתן להשתמש ב-Alert כאן אם רוצים להציג הודעה למשתמש מיד
        Alert.alert("שגיאה", "לא ניתן לטעון קטגוריות. נסה שוב מאוחר יותר.");
        throw error; // זרוק את השגיאה הלאה לטיפול בקומפוננטה (למשל, הצגת הודעת שגיאה על המסך)
    }
};

/**
 * פונקציית עזר לקבלת שם קטגוריה לפי ID **מרשימה קיימת** של קטגוריות.
 * פונקציה זו **אינה** מבצעת קריאת API.
 * היא מקבלת את רשימת כל הקטגוריות כארגומנט ראשון, ואת ה-ID כארגומנט שני.
 */
export const getCategoryNameFromListById = (categoriesList: Category[], categoryId: string): string => {
    const category = categoriesList.find(cat => cat._id === categoryId);
    return category ? category.name : 'קטגוריה לא ידועה';
};
