# Local Memory Database Plan

## Purpose
The Veris Memory System is entirely local-first, privacy-by-default. It provides the LLM context of past conversations, facts, user preferences, and indexes without relying on cloud vectors.

## Schema Tables
- `conversation_history`: Log of user inputs and agent responses, tagged with timestamps.
- `learned_facts`: Explicit instructions or identified properties the user wants Veris to remember.
- `user_preferences`: Device preferences and user defaults.
- `tool_events`: Complete audit log of all tool executions.
- `agent_tasks`: Queue of ongoing asynchronous agent tasks.
- `document_index`: Lightweight SQLite FTS (Full Text Search) table for parsing and understanding local user documents securely.
- `permission_audit_log`: Record of granted/denied system access by user.

## Data Retention and Management
Users have unrestricted access to inspect, scrub, export, or completely delete any row in the SQLite database through a secure data management panel.
