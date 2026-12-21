export const publicEnv = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "",
  firebaseApiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? "",
  firebaseProjectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? "",
};

// Fail fast in dev/CI if a secret-looking variable is accidentally exposed via EXPO_PUBLIC_
for (const [key, value] of Object.entries(process.env)) {
  if (
    key.startsWith("EXPO_PUBLIC_") &&
    /(SECRET|PRIVATE|ADMIN|GEMINI|OPENAI|SERVICE_ROLE)/i.test(key) &&
    value
  ) {
    throw new Error(`Forbidden public env var detected: ${key}`);
  }
}
