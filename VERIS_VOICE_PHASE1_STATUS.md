# Veris Voice Input Phase 1 Status

## Status

Voice Input Phase 1: Browser Push-to-Talk is source-complete.

## Completed

- Real annyang browser speech capture integrated
- Fake offline voice simulation removed
- Push-to-talk only
- `continuous: false`
- `autoRestart: false`
- unsupported browser fallback added
- microphone errors handled
- Android `RECORD_AUDIO` permission added
- web build passes
- model strings preserved
- UI/routing preserved
- no Phase 2 STT added

## Not Completed Inside AI Studio

- Physical APK generation

Reason:

AI Studio environment does not include Android SDK/Gradle build chain.

## Required External Build

Run Gradle build in Android Studio or Android-capable environment.

Expected APK:

```txt
veris-mobile/app/build/outputs/apk/debug/app-debug.apk
```

Next Phase

Do not begin Phase 2 until exported ZIP is backed up and APK is tested on Galaxy Z Fold 7.

Phase 2 candidates:

- Native Android STT
- Whisper/Vosk local transcription
- WebView permission bridge hardening
- wake-word support
- voice command router
