// Point this at your Hostinger MySQL + Node.js/Express deployment when ready.
// Empty API_BASE_URL keeps the app on built-in mock data so every screen works offline.
export const API_BASE_URL: string = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';
export const API_KEY: string = process.env.EXPO_PUBLIC_API_KEY ?? '';
export const REQUEST_TIMEOUT_MS = 15000;

export const SOCIETY_UPI_ID: string = process.env.EXPO_PUBLIC_SOCIETY_UPI_ID ?? 'societysaathi@upi';
export const SOCIETY_PAYEE_NAME: string = process.env.EXPO_PUBLIC_SOCIETY_PAYEE_NAME ?? 'Green Meadows Society';
