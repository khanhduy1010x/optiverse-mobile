import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './navigations/AppNavigator';
import { Provider } from 'react-redux';
import { store } from "@/redux/store";


export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>

        <AppNavigator />
      </Provider>
    </SafeAreaProvider>
  );
}

