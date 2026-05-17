// Font loader — Inter + JetBrains Mono via @expo-google-fonts.
//
// We resolve `expo-font` and the @expo-google-fonts packages via runtime
// require() to keep `tsc --noEmit` green even before `npm install` adds them.
// All three packages land at install time (see package.json).

// HackMI demo build: skip Google Fonts entirely and render with system
// fonts. The async loader was hanging on the splash when the @expo-google-fonts
// packages were missing or version-mismatched on SDK 54. System fonts read
// fine on dark surfaces and unblock the rest of the app.
export function useAuraFonts(): boolean {
  return true;
}
