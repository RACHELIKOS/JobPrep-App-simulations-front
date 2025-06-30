export interface Expert {
  _id: string; // המזהה הייחודי שמגיע מהשרת

  // שדות שמגיעים ישירות מהשרת:
  firstName: string;
  lastName: string;
  email: string;
  professionalFields: string[]; // מערך מקצועות
  avgRate: number; // דירוג ממוצע
  yearsOfExperience: number; // שנות ניסיון
  pricing: { [key: string]: number }; // אובייקט עם מחירי דקות (לדוגמה: {'30': 50, '60': 300})
  
  // יש לוודא אם קיימים בנתונים הגולמיים, או לספק ברירת מחדל/טיפול:
  location?: string; // הוספתי סימן שאלה כי לא הופיע בדוגמת הנתונים
  phone?: string;    // הוספתי סימן שאלה כי לא הופיע בדוגמת הנתונים
  image?: string;    // הוספתי סימן שאלה כי לא הופיע בדוגמת הנתונים

  // שדות "מעובדים" ש-ListExpert מצפה להם:
  name: string;      // שם מלא (firstName + lastName)
  specialty: string; // המקצוע הראשי (ראשון מ-professionalFields)
  price: number;     // מחיר מוגדר (לדוגמה, מחיר ל-60 דקות)
  rating: number;    // ממופה מ-avgRate
  experience: number; 
  // linkedinUrl?: string;
}
