# Mobile Release Checklist (`frontend/mobile`)

1. **Android (`android/app/build.gradle`)**:
   - Set `applicationId` and `versionCode` / `versionName`.
   - Add `google-services.json` from Firebase Console for FCM push notifications.
   - Configure release `signingConfig` with your upload keystore.
2. **iOS (`ios/Runner`)**:
   - Set Bundle Identifier & Team in Xcode.
   - Enable **Push Notifications** and **Background Modes (VoIP, Remote notifications)** capabilities.
   - Upload APNs Auth Key (`.p8`) to your push provider.
3. **Build**:
   ```bash
   flutter build appbundle --release
   flutter build ipa --release
   ```
