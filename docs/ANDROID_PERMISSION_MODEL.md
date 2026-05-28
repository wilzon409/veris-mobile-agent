# Android Permission & PhoneOps Model

## WebView and Native Permissions
When the WebView application requests capabilities that map down to hardware bounds, the requests traverse a bridge layout. 
This prevents the underlying web-container from randomly acquiring microphone access without native logging.

## Core Android Permissions
- `RECORD_AUDIO`: Only granted after the user taps "Allow" and the web container initializes speech listening. Denials catch and show fallback states without app crashes.

## Future PhoneOps Gate Constraints
To avoid agentic loops accidentally altering the system, the `PermissionGate` manages PhoneOps:
- **Human Presence Gate**: Validates the screen is active and user has engaged recently before a critical action is allowed.
- **Observe Only Mode**: Can describe actions or read settings, but write-capabilities are disabled.
- **Action Confirmation**: Hard UI stop before a state mutation on the Android file system, telephony, or payment layer occurs.
