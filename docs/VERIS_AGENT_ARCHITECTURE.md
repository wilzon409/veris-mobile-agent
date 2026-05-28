# Veris Agent Architecture

## Overview
This document outlines the architecture for upgrading Veris Mobile from a basic chat app into a phone-first local AI agent framework. This architecture is inspired by Google AI Edge Gallery but extended with strict privacy gating, local memory, and tools.

## Core Pillars
1. **Web UI Layer (React/TypeScript)**
   - Responsible for rendering the chat interface, UI interactions, and capturing Web-based fallback actions (e.g., Annyang voice).
2. **Native Bridge Layer (Kotlin)**
   - Acts as the secure interface between the JavaScript UI and the Android system.
3. **Agent Orchestrator**
   - Routes intents, manages conversation state, interfaces with the local model, and delegates tool calls.
4. **Local LLM Backend**
   - Manages inference via Google AI Edge, LiteRT-LM, or ONNX, completely locally when possible.
5. **Memory Database**
   - Stores local context, document index, and user history via SQLite.
6. **PhoneOps Safety Gate**
   - Centralized permission management to ensure dangerous tasks (sending messages, buying, changing settings) require explicit user confirmation.

## Execution Flow
1. User requests an action (Voice/Text UI).
2. IntentRouter determines the category.
3. Relevant context is pulled from MemoryDatabase.
4. LocalModelManager processes the request.
5. If the model invokes a native tool, ToolRouter attempts to execute it.
6. PermissionGate intercepts the request if it falls under restricted categories.
7. Result is sent back up the Native Bridge to the UI layer.
