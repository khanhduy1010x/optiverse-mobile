import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export function navigate(name: string, params?: any) {
  if (navigationRef.isReady()) {
    // Casting to any to avoid tight coupling with route types here
    (navigationRef as any).navigate(name, params);
  }
}