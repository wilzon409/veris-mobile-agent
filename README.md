# Project Veris Mobile

Veris Mobile is an advanced React UI prototype for an AI-centric, local-first mobile OS interface (targeted conceptually at foldable devices like the Z Fold series).

The application simulates complex AGI execution, local model provisioning, private memory enclaves, and device hardware bridges (such as turning on a flashlight or opening WiFi settings).

## Status: UI Prototype
This project currently exists as a **frontend React prototype** running in the browser. 

* **Hardware Actions:** Simulated in browser (`services/actions/BrowserActionAdapter.ts`). Structure exists for native Capacitor execution (`services/actions/CapacitorActionAdapter.ts`).
* **AI Routing:** Simulated open-source local LLMs alongside WebLLM (`@mlc-ai/web-llm`) browser integration for basic logic.
* **Storage:** Uses browser `localStorage` to simulate a protected local SQL/vector database.
* **Security:** Crypto logic is currently UI theater (synchronous obfuscation). 

## Runtime Modes

The app currently supports `browser_sim` mode by default.

To transition to production, the architecture expects one of the following modes to be implemented in full:

1. **`browser_sim`**: Current mode. UI demo using static responses and `localStorage`.
2. **`webllm_local`**: Runs `Llama-3.2-1B-Instruct-q4f16_1-MLC` using `@mlc-ai/web-llm` for real local inference in browser/webview.
3. **`veris_pc_core`**: Connects to a desktop-class backend via Tailscale/LAN.
4. **`openrouter_cloud`**: Fallback to cloud API providers with explicit `ALLOW_NET` user consent.

## Running the App

### Requirements
- Node.js (v18+)

### Setup

```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

### Build for Production
```bash
# Compile and build the React app
npm run build
```

## Adding Native Android Support

To make this a real Android application, wrap this Vite project with Capacitor:

1. Run `npm install @capacitor/core @capacitor/cli`
2. Initialize Capacitor: `npx cap init`
3. Add Android platform: `npm install @capacitor/android && npx cap add android`
4. Wire actual Capacitor plugins into `CapacitorActionAdapter.ts`.
5. Sync Web assets: `npm run build && npx cap sync`
6. Open Android Studio: `npx cap open android`

## Architecture overview

- `App.tsx`: Context manager, foldable screen simulator, and main routing.
- `services/orchestrator.ts`: Task router that delegates inference to local vs cloud "enclaves" based on OS-level network toggles.
- `services/mobileActions.ts`: Abstraction layer for hardware API capabilities.
- `services/security.ts`: Prototype-level data obfuscation module.
