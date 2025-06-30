import { Provider } from 'react-redux';
import store from '@/api/store';
import { PaperProvider } from 'react-native-paper';
import { Slot } from 'expo-router';
import { customTheme } from './screens/ReportIssueScreen';

export default function AppLayout() {
    return (
        <PaperProvider theme={customTheme}>
            <Provider store={store}>
                <Slot />
            </Provider>
        </PaperProvider>
    );
}













    // Prevent the splash screen from auto-hiding before asset loading is complete.
    // SplashScreen.preventAutoHideAsync();

    // export default function RootLayout() {
    //   const colorScheme = useColorScheme();
    //   const [loaded] = useFonts({
    //     SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    //   });
    //   useEffect(() => {
    //     if (loaded) {
    //       SplashScreen.hideAsync();
    //     }
    //   }, [loaded]);
    //   if (!loaded) {
    //     return null;
    //   }

    //   return (<>
    //     <Provider store={store}>
    //       {/* <CategorySelectionScreen /> works perfectly!! */}
    //       <ExpertManagement />  {/*works perfectly!!*/}

    //       {/* works perfectly!! */}
    //       {/* <CategorySelectionScreen /> */}

    //       {/* works perfectly!! */}
    //       {/* <ExpertManagement />  */}

    //       {/* <ApproveOrDeclineSimulation/> */}
    //       {/* <ExpertPersonalPricing /> */}

    //       {/* works perfectly!! */}
    //       {/* <SetPriceExpert/> */}

    //       {/* works perfectly!!  */}
    //       <ExpertAppointmentsHistory pendingSimulations={false} />

    //       {/* works perfectly!! */}
    //       {/* <AutomaticMessages /> */}

    //     </Provider>
    //   </>
    //   );

