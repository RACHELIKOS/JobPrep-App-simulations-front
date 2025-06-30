// import 'react-native-gesture-handler'; //!!חייב להיות ראשון
// import React from "react";
// import { createDrawerNavigator } from "@react-navigation/drawer";

// import ReportIssueScreen from './screens/ReportIssueScreen';
// import ExpertManagement from './screens/ExpertManagement';
// import CategorySelectionScreen from '@/app/screens/CategorySelectionScreen'
// import ExpertAppointmentsHistory from '@/app/screens/ExpertAppointmentsHistory';
// import ResumeScreen from '@/app/screens/ResumeScreen';
// import ReminderScreen from '@/app/screens/Reminder';
// import ExpertRating from '@/app/screens/ExpertRating';
// import LoginForm from '@/app/screens/AuthComponent';
// import ExpertAvailabilityCalendar from '@/app/screens/ExpertAvailable'
// import SimulationCancelledScreen from '@/app/screens/SimulationCancelledScreen'
// import MyComplaintsScreen from './screens/MyComplaintsScreen';
// import ExpertDashboard from './screens/ExpertDashboard';
// import TaxReportsScreen from './screens/ExpertReports';
// import AdminDashboard from './screens/AdminDashboard';
// import MainTabsWrapper from './MainTabsWrapper';
// import { PaperProvider } from 'react-native-paper';
// import AutomaticMessages from './screens/AutomaticMessages';
// import { AccountDeletedScreen } from './screens/AccountDeletedScreen';
// import DeleteAccountScreen from './screens/DeleteAccountScreen';
// import DeleteUserAccount from './screens/DeleteUserAccount';
// import SimulationsList from './screens/SimulationList';
// import ChatScreen from './screens/ChatScreen';


// const Drawer = createDrawerNavigator();

// export default function RootDrawer() {
//     return (
//         <PaperProvider>
//             <Drawer.Navigator initialRouteName='Tabs'>
//                 <Drawer.Screen name="Tabs" component={MainTabsWrapper} options={{ title: 'Home' }} />

//                 <Drawer.Screen name="All Simulations❌" component={SimulationsList} />
//                 {/* expert: */}
//                 <Drawer.Screen name="Expert Management❌" component={ExpertManagement} />
//                 <Drawer.Screen name="Expert Availability Calendar❌" component={ExpertAvailabilityCalendar} />
//                 <Drawer.Screen name="Category Selection Screen❌" component={CategorySelectionScreen} />
//                 <Drawer.Screen
//                     name="Simulations History❌"
//                     component={() => <ExpertAppointmentsHistory pendingSimulations={false} />}
//                 />

//                 <Drawer.Screen name="Automatic Messages❌" component={AutomaticMessages} />
//                 <Drawer.Screen name="Tax Reports Screen❌" component={() => <TaxReportsScreen expertId="123456" />} />

//                 {/* admin */}
//                 <Drawer.Screen name="Admin Dashboard❌" component={AdminDashboard} />

//                 {/* user */}
//                 <Drawer.Screen name="Report Issue Screen❌" component={ReportIssueScreen} />
//                 <Drawer.Screen name="My Complaints Screen❌" component={MyComplaintsScreen} />

//                 {/* else */}
//                 <Drawer.Screen
//                     name="Simulation Cancelled Screen❌"
//                     component={() => <SimulationCancelledScreen status="cancelled_by_user" />}
//                 />

//                 <Drawer.Screen name="Expert Rating❌" component={() => <ExpertRating token="bhn" userID="xdsa" expertID="xcd" />} />
//             </Drawer.Navigator>
//         </PaperProvider>
//     );
// }