# Tool Calling Architecture

The Veris Android Agent uses a highly structured tool-calling pipeline that intercepts any function calls made by the LLM and processes them securely on the host Android device.

## Core Modules
1. **ToolRouter**
   - Receives LLM JSON function calls and matches them against the `ToolRegistry`.
2. **ToolRegistry**
   - Contains definitions and input schema for every registered tool.
3. **PermissionGate**
   - Checks the requested tool against the user's granted permissions and security level before allowing execution.
4. **ToolExecutionLog**
   - Audit trail of any tool executed on the device, visible to the user.

## Security Levels
Tools are strictly categorized by their capability.

### 1. Safe Read-Only
Can execute locally without explicit confirmation (e.g., checking battery, calculating numbers, querying local SQLite memory logs).

### 2. Permission Required
Can execute, but requires Android system-level permissions granted proactively (e.g., reading location, viewing calendar hooks).

### 3. Dangerous / Confirm Required
Blocked immediately; user must explicitly press an "Allow" or "Confirm" interface button (e.g., sending texts, emails, modifying settings, sharing data externally).
