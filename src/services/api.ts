import { NativeModules, Platform } from 'react-native';
import type { Offer } from '../data/offers';
import { getDeviceDetails } from '../utils/deviceInfo';
import type { DeviceInfoPayload } from '../utils/deviceInfo';

export type PayoutMethod = 'Paytm' | 'GPay';

export type WalletState = {
  deviceId: string;
  coins: number;
  gems: number;
  streakDay: number;
  streakClaimedToday: boolean;
};

export type ClaimPayload = {
  offerId: string;
  payoutMethod: PayoutMethod;
  mobileNumber: string;
  email: string;
  latitude: number;
  longitude: number;
  photoBase64: string;
  deviceInfo?: DeviceInfoPayload;
};

export type ClaimResponse = {
  claim: {
    id: number;
    offer_id: string;
    device_id: string;
    payout_method: PayoutMethod;
    mobile_number: string;
    email: string;
    latitude: number;
    longitude: number;
    device_info: DeviceInfoPayload & {
      ipAddress?: string | null;
      userAgent?: string | null;
    };
    coins_awarded: number;
    status: string;
    created_at: string;
  };
  wallet: {
    deviceId: string;
    coins: number;
    gems: number;
    streakDay: number;
  };
};

function resolveApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  const scriptUrl: string | undefined =
    NativeModules.SourceCode?.getConstants?.()?.scriptURL ??
    NativeModules.SourceCode?.scriptURL;

  if (scriptUrl) {
    const match = scriptUrl.match(/^https?:\/\/([^:/]+)/i);
    if (match?.[1]) {
      return `http://${match[1]}:4000`;
    }
  }

  return Platform.OS === 'android'
    ? 'http://10.0.2.2:4000'
    : 'http://localhost:4000';
}

export const API_BASE_URL = resolveApiBaseUrl();

export function getDeviceId(): string {
  return `player-${Platform.OS}-01`;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }
  return data;
}

export async function fetchOffers(): Promise<Offer[]> {
  const response = await fetch(`${API_BASE_URL}/api/offers`);
  const data = await parseJsonResponse<{ offers: Offer[] }>(response);
  return data.offers;
}

export async function fetchWallet(): Promise<WalletState> {
  const deviceId = encodeURIComponent(getDeviceId());
  const response = await fetch(`${API_BASE_URL}/api/wallet/${deviceId}`);
  const data = await parseJsonResponse<{ wallet: WalletState }>(response);
  return data.wallet;
}

export async function submitOfferClaim(
  payload: ClaimPayload
): Promise<ClaimResponse> {
  const deviceInfo = payload.deviceInfo ?? getDeviceDetails();
  const response = await fetch(`${API_BASE_URL}/api/claims`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      deviceInfo,
      deviceId: getDeviceId(),
    }),
  });
  return parseJsonResponse<ClaimResponse>(response);
}
