import { OrderedSimulation } from "./orderedSimulationType";
export interface ExpertAvailability {
  date: Date;
  availableHours: string[]; // לדוגמה: ["09:00 - 10:00", "11:00 - 12:00"]
  [key: string]: any; // Allows for other properties not explicitly defined
}

export interface Expert {
  _id?: string; 
  firstName: string;
  password?: string;
  lastName: string;
  email: string;
  role?: "expert"; // נוסף בהתבסס על ההקשר
  professionalFields: string[]; 
  avgRate?: number; 
  yearsOfExperience: number; 
  pricing?: { [key: string]: number }; 
  location?: string; 
  phone?: string;    
  phone_number?: string;    
  image?: string;    
  name?: string;     
  specialty?: string[]; 
  price?: number;     
  rating?: number;   
  experience?: number;
  linkedinUrl?: string;
  availability?: ExpertAvailability[];
  profilPicture?: string;
  documents ?: string[];
  documentsUsageApproved?: boolean;
  
}

export interface User {
  _id?: string;
  userName: string;
  email: string;
  password?: string; // אמור לא להישלח ללקוח בדרך כלל
  phone?: string;
  phone_number?: string;
  role?: "user" | "admin";
  // created_at: Date;
  // profession?: string;
  // description?: string;
  // favoriteExperts: string[]; // מערך של ObjectIds של Expert
  // simulation: string[]; // מערך של ObjectIds של OrderedSimulation
}

export interface SimulationPayload {
  userId: string;
  expertId: string;
  date: string; // מניחים ISO string כמו "YYYY-MM-DDTHH:mm:ss.sssZ"
  startTime: string;
  endTime: string
  // הוסף כאן כל שדה נדרש אחר, לדוגמה:
  // duration?: number; // אם אופציונלי
  // someOtherField: string; // אם נדרש
  categoryId: string; // קטגוריה, אם רלוונטי
  simulation: string; // ID של סימולציה, אם רלוונטי
  status?: "completed" | "cancelled" | "in-progress" | "failed" | "scheduled"; // סטטוס
  duration?: number; // משך זמן הסימולציה בדקות, אם רלוונטי
}

export interface AuthResponse {
  user?: User; // אופציונלי עבור משתמשים
  expert?: Expert; // אופציונלי עבור מומחים
  token: string;
}


export interface AutoMessageEntry {
  message: string;
  enabled: boolean;
};
export interface ExpertAutoMessages {
  noAvailability: AutoMessageEntry;
  beforeSimulation: AutoMessageEntry;
  technicalUpdate: AutoMessageEntry;
};

export interface UserState {
  userId: string,
  userFirstName: string;
  userLastName: string;
  userEmail: string;
  userPhoneNumber: string;
  role: "user" | "admin",

}
export interface SimulationPayload {
  userId: string;
  expertId: string;
  date: string; // מניחים ISO string כמו "YYYY-MM-DDTHH:mm:ss.sssZ"
  startTime: string;
  endTime: string
  // הוסף כאן כל שדה נדרש אחר, לדוגמה:
  // duration?: number; // אם אופציונלי
  // someOtherField: string; // אם נדרש
  categoryId: string; // קטגוריה, אם רלוונטי
  simulation: string; // ID של סימולציה, אם רלוונטי
  status?: "completed" | "cancelled" | "in-progress" | "failed" | "scheduled"; // סטטוס
  duration?: number; // משך זמן הסימולציה בדקות, אם רלוונטי
}
export type RootStackParamList = {
  Search: undefined;
  List: undefined;
  OneExpert: { expertData: Expert }; // שינוי מ- 'expert' ל- 'Expert' [cite: 4]
  // ... פרמטרי ניווט נוספים
};
export interface AuthResponse {
  user?: User; // אופציונלי עבור משתמשים
  expert?: Expert; // אופציונלי עבור מומחים
  token: string;
}

export type AuthUser = User | Expert; // שינוי מ- 'expert' ל- 'Expert' [cite: 4]

export interface MonthlyIncome {
  [month: string]: number;
}


// --- API Request & Response Types ---

export interface LoginRequest {
  email: string;
  password: string;
  role: "user" | "expert" | "admin";
}

export interface FormValues {
  _id?: string;
  name: string;
  email: string;
  password: string;
}

export interface TaxReportFile {
  uri: string;
  name: string;
}

// אם את צריכה גם את הממשק הבא, הוסיפי אותו בנפרד:
export interface ExpertDashboardState {
  avgRating: number,
  simulations: OrderedSimulation[],
  currentIncome: MonthlyIncome,

}

// --- API Request & Response Types ---

export interface LoginRequest {
  email: string;
  password: string;
  role: "user" | "expert" | "admin";
}

export interface FormValues {
  _id?: string;
  name: string;
  email: string;
  password: string;
}

export interface TaxReportFile {
  uri: string;
  name: string;
}

export interface Category {
    _id: string;
    name: string;
    description?: string;
    // הוסף שדות נוספים לפי הצורך
}

export interface CategoriesResponse {
    categories: Category[];
    message?: string;
}

export interface UpdateProfileData {
  _id?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  linkedinUrl?: string;
  professionalFields?: string[];
  profilPicture?: string;
  yearsOfExperience?: number;
  userName?: string;
  phone?: string;
}
