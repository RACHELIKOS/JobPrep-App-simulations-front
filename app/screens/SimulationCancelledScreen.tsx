// import React from 'react';
// import { View, StyleSheet } from 'react-native';
// import { Text, Button, useTheme } from 'react-native-paper';
// import { useNavigation } from '@react-navigation/native';

// type SimulationStatus = 'cancelled_by_expert' | 'cancelled_by_user' | 'rejected';

// interface Props {
//   status: SimulationStatus;
// }

// const SimulationCancelledScreen: React.FC<Props> = ({ status }) => {
//   const navigation = useNavigation();
//   const theme = useTheme();

//   const getMessage = () => {
//     switch (status) {
//       case 'cancelled_by_expert':
//         return 'הסימולציה בוטלה על ידי המומחה. נשמח שתבחר מועד חדש!';
//       case 'cancelled_by_user':
//         return 'ביטלת את הסימולציה. תוכל להזמין מועד חדש בכל עת.';
//       case 'rejected':
//         return 'הסימולציה נדחתה. נסה להזמין מועד אחר.';
//       default:
//         return 'סטטוס לא ידוע.';
//     }
//   };

// //   const handleReschedule = () => {
// //     navigation.navigate('SimulationBooking' as never); 
// //   };
// // onPress={handleReschedule}
//   return (
//     <View style={styles.container}>
//       <Text style={styles.icon}>⚠️</Text>
//       <Text style={styles.message}>{getMessage()}</Text>
//       <Button mode="contained"  style={styles.button}>
//         הזמן סימולציה חדשה
//       </Button>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     padding: 24,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   icon: {
//     fontSize: 48,
//     marginBottom: 20,
//   },
//   message: {
//     fontSize: 18,
//     textAlign: 'center',
//     color: '#333',
//     marginBottom: 30,
//     lineHeight: 28,
//   },
//   button: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
// });

// export default SimulationCancelledScreen;
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';

type SimulationStatus = 'cancelled_by_expert' | 'cancelled_by_user' | 'rejected';

interface Props {
  status: SimulationStatus;
}

const SimulationCancelledScreen: React.FC<Props> = ({ status }) => {
  const navigation = useNavigation();
  const theme = useTheme();

  const getMessage = () => {
    switch (status) {
      case 'cancelled_by_expert':
        return 'The simulation was cancelled by the expert due to a scheduling change. You may select an alternative time at your convenience.';
      case 'cancelled_by_user':
        return 'The simulation has been cancelled as requested. You can reschedule at any time.';
      case 'rejected':
        return 'Your simulation request was not approved, likely due to availability or scheduling mismatch. You may try selecting a different time or expert.';
      default:
        return 'An error occurred while identifying the simulation status. Please try again later.';
    }
  };

  const getTitle = () => {
    switch (status) {
      case 'cancelled_by_expert':
        return 'Simulation Cancelled by Expert';
      case 'cancelled_by_user':
        return 'Simulation Cancelled';
      case 'rejected':
        return 'Simulation Request Rejected';
      default:
        return 'Unknown Status';
    }
  };

//   const handleReschedule = () => {
//     navigation.navigate('SimulationBooking' as never);
//   };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.icon}>⚠️</Text>
        <Text style={styles.title}>{getTitle()}</Text>
        <Text style={styles.message}>{getMessage()}</Text>
        <Button
          mode="contained"
        //   onPress={handleReschedule}
          style={styles.button}
          labelStyle={{ fontSize: 16 }}
        >
          Book a New Simulation
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
    color: '#222',
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#444',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 24,
    width: '100%',
  },
});

export default SimulationCancelledScreen;
