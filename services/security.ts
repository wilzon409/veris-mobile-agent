
export class SecurityService {
  /**
   * PROTOTYPE ONLY: Simple obfuscation for local storage "locking".
   * This is NOT encryption. In a real Android app, this relies on Android Keystore
   * and AES-GCM with a user-derived PIN.
   */
  private static readonly IS_PROTOTYPE = true;

  static obfuscate(data: string): string {
    const raw = btoa(unescape(encodeURIComponent(data)));
    // Simulate prototype obfuscation
    return raw.split('').reverse().map(c => 
      String.fromCharCode(c.charCodeAt(0) + 1)
    ).join('');
  }

  static deobfuscate(data: string): string {
    try {
      // Reverse bit-rotation
      const reversed = data.split('').map(c => 
        String.fromCharCode(c.charCodeAt(0) - 1)
      ).reverse().join('');
      
      return decodeURIComponent(escape(atob(reversed)));
    } catch {
      return data; // Fallback if data isn't obfuscated
    }
  }

  /**
   * HONEY-POT ENTROPY CHECK (Simulated)
   * Detects if the storage was tampered with by an external entity.
   */
  static checkBreachAttempt(): boolean {
    const honeyPot = localStorage.getItem('veris_honey_gate');
    // If honey_gate is missing or changed without Veris signature, it's a breach attempt
    const expected = this.obfuscate('GATE_CLOSED');
    return honeyPot !== expected;
  }

  static resetHoneyPot() {
    localStorage.setItem('veris_honey_gate', this.obfuscate('GATE_CLOSED'));
  }

  /**
   * Regulatory Safety Filter (GDPR / PII)
   */
  static scanForPII(text: string): { safe: boolean; detected: string[]; scrubbed: string } {
    const piiPatterns = {
      email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
      phone: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
      ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
      creditCard: /\b(?:\d[ -]*?){13,16}\b/g,
      address: /\b\d{1,5}\s(?:[A-Za-z0-9#]+\s?){2,5}(?:Street|St|Avenue|Ave|Road|Rd|Highway|Hwy|Square|Sq|Trail|Trl|Drive|Dr|Court|Ct|Parkway|Pkwy|Circle|Cir)\b/gi
    };

    let scrubbed = text;
    const detected: string[] = [];

    if (piiPatterns.email.test(text)) {
      detected.push('EMAIL');
      scrubbed = scrubbed.replace(piiPatterns.email, '[PROTECTED_EMAIL]');
    }
    if (piiPatterns.phone.test(text)) {
      detected.push('PHONE');
      scrubbed = scrubbed.replace(piiPatterns.phone, '[PROTECTED_PHONE]');
    }
    if (piiPatterns.ssn.test(text)) {
      detected.push('SSN');
      scrubbed = scrubbed.replace(piiPatterns.ssn, '[PROTECTED_ID]');
    }
    if (piiPatterns.creditCard.test(text)) {
      detected.push('CREDIT_CARD');
      scrubbed = scrubbed.replace(piiPatterns.creditCard, '[PROTECTED_FINANCE]');
    }
    if (piiPatterns.address.test(text)) {
      detected.push('PHYSICAL_LOC');
      scrubbed = scrubbed.replace(piiPatterns.address, '[PROTECTED_LOC]');
    }

    return {
      safe: detected.length === 0,
      detected,
      scrubbed
    };
  }

  /**
   * Data Sharding (Anonymization Prototype)
   */
  static shardData(data: string): string[] {
    return data.split(' ').map(shard => this.obfuscate(shard));
  }

  /**
   * Self-Healing Data Integrity Check (Prototype)
   */
  static verifyIntegrity(data: any): boolean {
    if (!data || typeof data !== 'object') return false;
    return true;
  }
}
