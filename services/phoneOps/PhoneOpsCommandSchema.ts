/**
 * PhoneOpsCommandSchema - JSON schemas for local LLM to execute actions
 */
export interface PhoneCommand {
  action: 'tap' | 'scroll' | 'input' | 'read';
  target: string;
  value?: string;
}
