import * as Device from 'expo-device';
import { Dimensions, PixelRatio, Platform } from 'react-native';

export type DeviceInfoPayload = {
  brand: string | null;
  manufacturer: string | null;
  modelName: string | null;
  designName: string | null;
  deviceName: string | null;
  osName: string | null;
  osVersion: string | null;
  platform: string;
  platformApiLevel: number | null;
  isDevice: boolean;
  totalMemory: number | null;
  screenWidth: number;
  screenHeight: number;
  pixelRatio: number;
  timezone: string | null;
  locale: string | null;
};

export function getDeviceDetails(): DeviceInfoPayload {
  const { width, height } = Dimensions.get('window');
  let timezone: string | null = null;
  let locale: string | null = null;

  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions();
    timezone = resolved.timeZone ?? null;
    locale = resolved.locale ?? null;
  } catch {
    timezone = null;
    locale = null;
  }

  return {
    brand: Device.brand ?? null,
    manufacturer: Device.manufacturer ?? null,
    modelName: Device.modelName ?? null,
    designName: Device.designName ?? null,
    deviceName: Device.deviceName ?? null,
    osName: Device.osName ?? null,
    osVersion: Device.osVersion ?? String(Platform.Version),
    platform: Platform.OS,
    platformApiLevel: Device.platformApiLevel ?? null,
    isDevice: Device.isDevice,
    totalMemory: Device.totalMemory ?? null,
    screenWidth: Math.round(width),
    screenHeight: Math.round(height),
    pixelRatio: PixelRatio.get(),
    timezone,
    locale,
  };
}
