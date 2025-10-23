import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './navigations/AppNavigator';
import { Provider } from 'react-redux';
import { store } from "@/redux/store";
import FocusStatusBanner from '@/components/common/FocusStatusBanner.component';

export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>

        <AppNavigator />
        <FocusStatusBanner />
      </Provider>
    </SafeAreaProvider>
  );
}

