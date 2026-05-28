# Build Veris APK From Exported ZIP

## Status

This project has completed Voice Input Phase 1 at source level.

AI Studio can build the web bundle but cannot produce the final APK unless Android SDK/Gradle tooling exists in the environment.

## Build Requirements

Install:

- Android Studio
- Android SDK
- JDK 17 or compatible JDK required by Gradle
- USB debugging enabled on Galaxy Z Fold 7

## Build Steps

1. Export ZIP from AI Studio.
2. Extract ZIP on a computer with Android Studio.
3. Open terminal at project root.
4. Run:

```bash
npm install
npm run build
cd veris-mobile
./gradlew assembleDebug
```

Windows:

```bash
npm install
npm run build
cd veris-mobile
gradlew.bat assembleDebug
```

APK Output

Expected APK path:

```txt
veris-mobile/app/build/outputs/apk/debug/app-debug.apk
```

Install APK

```bash
adb install -r veris-mobile/app/build/outputs/apk/debug/app-debug.apk
```

Z Fold 7 Validation

Test:

1. App launches
2. Chat page opens
3. Tap mic
4. Android asks for microphone permission
5. Allow permission
6. Speak: "test voice input"
7. Text appears in input box
8. Tap mic again and listening stops
9. Deny permission and confirm no crash
10. Fold/unfold screen and confirm layout stays stable

Result Logic

Chrome works + WebView works = Phase 1 fully validated.

Chrome works + WebView fails = source implementation is okay, WebView permission bridge is likely missing or unsupported. Move to Phase 2 Native Android STT.

Chrome fails too = browser permission or annyang implementation issue.
