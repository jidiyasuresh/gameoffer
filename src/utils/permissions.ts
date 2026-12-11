import { Alert, Linking } from 'react-native';
import * as Location from 'expo-location';
import type { LocationObject } from 'expo-location';
import { Camera } from 'expo-camera';

export async function openAppSettings(): Promise<void> {
  try {
    await Linking.openSettings();
  } catch (error) {
    console.error('Failed to open app settings:', error);
    Alert.alert('ભૂલ', 'ડિવાઇસ સેટિંગ્સ ખોલી શકાયા નથી.');
  }
}

export async function requestStartupPermissions(): Promise<void> {
  try {
    const currentLocation = await Location.getForegroundPermissionsAsync();
    if (currentLocation.status !== 'granted') {
      await Location.requestForegroundPermissionsAsync();
    }

    const currentCamera = await Camera.getCameraPermissionsAsync();
    if (currentCamera.status !== 'granted') {
      await Camera.requestCameraPermissionsAsync();
    }
  } catch (error) {
    console.warn('Startup permission prompt skipped:', error);
  }
}

export async function getUserLocation(): Promise<LocationObject | null> {
  try {
    const existing = await Location.getForegroundPermissionsAsync();
    const status =
      existing.status === 'granted'
        ? existing.status
        : (await Location.requestForegroundPermissionsAsync()).status;

    if (status !== 'granted') {
      Alert.alert(
        'લોકેશન મંજૂરી જરૂરી',
        'ઑફર ક્લેઇમની ચકાસણી માટે કૃપા કરીને લોકેશનની મંજૂરી આપો.',
        [
          { text: 'રદ કરો', style: 'cancel' },
          { text: 'સેટિંગ્સ ખોલો', onPress: () => void openAppSettings() },
        ]
      );
      return null;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return location;
  } catch (error) {
    console.error('Error getting user location:', error);
    Alert.alert('લોકેશન ભૂલ', 'તમારું હાલનું લોકેશન મેળવી શકાયું નથી.');
    return null;
  }
}

export async function requestCameraPermission(): Promise<boolean> {
  try {
    const existing = await Camera.getCameraPermissionsAsync();
    const status =
      existing.status === 'granted'
        ? existing.status
        : (await Camera.requestCameraPermissionsAsync()).status;

    if (status !== 'granted') {
      Alert.alert(
        'કેમેરા મંજૂરી જરૂરી',
        'ક્લેઇમ માટે તમારો ચહેરાનો ફોટો લેવા કૃપા કરીને કેમેરાની મંજૂરી આપો.',
        [
          { text: 'રદ કરો', style: 'cancel' },
          { text: 'સેટિંગ્સ ખોલો', onPress: () => void openAppSettings() },
        ]
      );
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error requesting camera permission:', error);
    Alert.alert('કેમેરા ભૂલ', 'કેમેરાની મંજૂરી મેળવી શકાઈ નથી.');
    return false;
  }
}
