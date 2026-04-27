// App.tsx
// Entry point — sets up theme provider, notification listeners, and navigation

import React, { useEffect, useRef, useCallback } from 'react';
import { useColorScheme, AppState, AppStateStatus, Platform } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';

import { AppNavigator } from './src/navigation/AppNavigator';
import { lightTheme, darkTheme } from './src/utils/theme';
import { requestNotificationPermissions } from './src/services/notificationService';
import { getVehicles } from './src/services/storageService';
import { rescheduleAllNotifications } from './src/services/notificationService';

export default function App() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const appState = useRef(AppState.currentState);
  const isWeb = Platform.OS === 'web';

  /**
   * On app foreground: reschedule notifications in case system cleared them.
   */
  const handleAppStateChange = useCallback(async (nextState: AppStateStatus) => {
    if (
      appState.current.match(/inactive|background/) &&
      nextState === 'active'
    ) {
      // App came to foreground — refresh notifications
      const vehicles = await getVehicles();
      await rescheduleAllNotifications(vehicles);
    }
    appState.current = nextState;
  }, []);

  useEffect(() => {
    // Only set up native listeners on non-web platforms
    if (isWeb) {
      return;
    }

    try {
      // Request permissions and do initial notification reschedule
      requestNotificationPermissions();

      const subscription = AppState.addEventListener(
        'change',
        handleAppStateChange
      );

      // Handle notification taps (when app is opened from a notification)
      const notifSubscription =
        Notifications.addNotificationResponseReceivedListener((response) => {
          const data = response.notification.request.content.data;
          console.log('[App] Notification tapped:', data);
          // In a more complete app, you'd navigate to the vehicle detail here
        });

      return () => {
        subscription.remove();
        notifSubscription.remove();
      };
    } catch (error) {
      console.error('[App] Error setting up listeners:', error);
    }
  }, [handleAppStateChange, isWeb]);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <AppNavigator />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
