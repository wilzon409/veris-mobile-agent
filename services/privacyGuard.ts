export enum SensitivityLevel {
  SAFE = 'SAFE',
  CONFIRM_REQUIRED = 'CONFIRM_REQUIRED',
  BLOCKED = 'BLOCKED'
}

export interface PrivacyResult {
  decision: SensitivityLevel;
  categories: string[];
  reason: string;
  safeMessage: string;
}

export class PrivacyGuard {
  static evaluatePayload(payload: string): PrivacyResult {
    const categories: string[] = [];
    let decision = SensitivityLevel.SAFE;

    // ALWAYS block: passwords, tokens, API keys
    const blockedPatterns = [
      { name: 'password', regex: /password/i },
      { name: 'token', regex: /bearer\s+[\w.-]+/i }, // any bearer token
      { name: 'token', regex: /\btoken\b/i },
      { name: 'api_key', regex: /api[_-]?key/i },
      { name: 'secret', regex: /secret/i },
      { name: 'credential', regex: /credential/i },
      { name: 'seed_phrase', regex: /\b(word\s*12|word\s*24|seed\s*phrase|mnemonic)\b/i },
      { name: 'private_key', regex: /private[_-]?key/i }
    ];

    // Block from OpenRouter without explicit confirmation:
    const confirmPatterns = [
      { name: 'memory vault', regex: /memory\s*vault/i },
      { name: 'legal', regex: /legal|custody/i },
      { name: 'health', regex: /health|medical|diagnosis|prescription/i },
      { name: 'finance', regex: /finance|bank|account\s*number/i },
      { name: 'crypto', regex: /crypto|wallet/i },
      { name: 'phone_log', regex: /phone\s*log|call\s*log/i },
      { name: 'document', regex: /document|private\s*file/i },
      { name: 'message', regex: /private\s*message|sms|text\s*message/i },
      { name: 'ssn', regex: /social\s*security|ssn/i }
    ];

    for (const pat of blockedPatterns) {
      if (pat.regex.test(payload)) {
        categories.push(pat.name);
        decision = SensitivityLevel.BLOCKED;
      }
    }

    if (decision === SensitivityLevel.SAFE) {
      for (const pat of confirmPatterns) {
        if (pat.regex.test(payload)) {
          categories.push(pat.name);
          decision = SensitivityLevel.CONFIRM_REQUIRED;
        }
      }
    }

    let reason = "";
    let safeMessage = "Content is safe.";
    if (decision === SensitivityLevel.BLOCKED) {
      reason = `Payload contains blocked sensitive data related to: ${categories.join(', ')}`;
      safeMessage = "PRIVACY_BLOCKED";
    } else if (decision === SensitivityLevel.CONFIRM_REQUIRED) {
      reason = `Payload contains private data requiring confirmation: ${categories.join(', ')}`;
      safeMessage = "PRIVACY_CONFIRM_REQUIRED";
    }

    return { decision, categories, reason, safeMessage };
  }
}
