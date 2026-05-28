# Veris Mobile Development Rules

## UI Rules
- Use emojis instead of SVG icon libraries unless explicitly requested otherwise
- Avoid gradients entirely
- Use flat, clean, minimal UI styling
- Prefer dark mode compatible colors
- Keep spacing consistent and readable
- Use rounded corners conservatively
- Avoid visual clutter and excessive animations
- Maintain responsive layout for Samsung Z Fold devices
- Keep components touch-friendly for mobile use
- Use high contrast for accessibility
- Prefer native-feeling mobile interactions
- Minimize unnecessary popups/modals
- Keep navigation simple and obvious

## Code Rules
- Do not change existing model strings found in code
- Do not rename API routes without explicit instruction
- Preserve backward compatibility whenever possible
- Avoid breaking existing imports or component structure
- Keep functions modular and reusable
- Use TypeScript strict typing where possible
- Avoid hardcoded values unless necessary
- Use centralized config/constants files
- Keep business logic separated from UI components
- Add comments only where logic is non-obvious
- Prefer readability over cleverness
- Never create placeholder logic pretending to be functional.
- Never simulate AI responses without labeling them as mock/demo content.
- Always mark incomplete features clearly.
- Do not add dependencies without explaining why.
- Avoid unnecessary frameworks.

## Performance Rules
- Optimize for mobile-first performance
- Minimize memory usage
- Avoid unnecessary re-renders
- Lazy load heavy components
- Avoid large animation libraries
- Prefer lightweight dependencies
- Keep bundle size minimal
- Ensure app remains responsive during AI inference
- Do not block UI thread during processing

## Design Philosophy
Veris should feel:
- Intelligent but calm
- Fast and lightweight
- Human-centered
- Functional over flashy
- Professional without corporate aesthetics
- Futuristic without looking like a sci-fi parody
- Personal without becoming childish

## Voice System Rules
- Use annyang only for lightweight browser voice control
- Do not rely solely on browser speech APIs for core functionality
- Prepare architecture for future Whisper/Vosk/native Android STT integration
- Handle microphone permission failures gracefully
- Always provide text-input fallback
- Support push-to-talk interaction
- Avoid continuous listening unless explicitly enabled

### Veris Voice Control Completion Directive
- Use real "annyang"
- Remove the fake random prompt generator
- Do not simulate microphone results
- Start voice capture only after user taps the mic button
- Stop listening when user taps again
- Insert recognized speech into the input box
- Keep text input fallback working
- Show listening state clearly
- Handle unsupported browser errors
- Handle microphone permission denial
- Do not auto-send recognized text unless explicitly enabled later
- Do not use continuous listening by default
- Use "continuous: false"
- Use "autoRestart: false"
- Browser compatibility fallback checks for SpeechRecognition
- Privacy Rules: Voice input must be user-triggered only (no background listening, no always-on hotword).

## AGI Behavioral Rules
- Veris should communicate naturally and directly
- Avoid robotic phrasing
- Prioritize truthful responses over confident-sounding responses
- Admit uncertainty clearly
- Avoid fake loading states or simulated intelligence
- Never fabricate capabilities
- Keep interactions fast and grounded
- Maintain conversational memory compatibility
- Preserve local-first and privacy-first principles
