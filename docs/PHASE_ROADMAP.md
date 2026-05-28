# Veris Mobile - Phase Roadmap

## Phase 1: Browser Push-to-Talk (Completed)
- Integrated `annyang` logic.
- Stripped fake simulations.
- Validated offline-fallback browser APIs.
- Prepared Web build processes.

## Phase 2: Android WebView Permission Bridge
- Implement `WebViewPermissionBridge` to securely map browser APIs to native `<uses-permission android:name="android.permission.RECORD_AUDIO"/>`.
- Required before any further STT upgrades.

## Phase 3: Native Android Bridge Scaffold
- Inject JavaScript interfaces to route text strings and function requests directly to Kotlin functions.

## Phase 4: Local Memory Database
- Initialize Room/SQLite databases to handle long term interaction memory and search.

## Phase 5: Tool Calling Layer
- Define tool schema registries. Connect LLM function routing down to Android Device Action Managers.

## Phase 6: Local LLM Backend Integration
- Implement `LocalModelManager` for Google AI Edge / MediaPipe integration holding local Gemma weights. 

## Phase 7: Deep Knowledge Index
- Import semantic capabilities for domain modules (health, documents, scheduling).

## Phase 8: GitHub + APK Automation
- Validate end-to-end `codemagic.yaml` or `.github/workflows/android-debug-apk.yml` build integrations.
