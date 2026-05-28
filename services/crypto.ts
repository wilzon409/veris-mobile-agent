export class CryptoService {
  /**
   * Generates a reproducible encryption key from a user password/pin for secure AES-GCM data storage.
   * This REPLACES the synchronous obfuscation theater from SecurityService.
   */
  static async deriveKey(pinOrPassword: string, salt: Uint8Array): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      encoder.encode(pinOrPassword),
      { name: "PBKDF2" },
      false,
      ["deriveBits", "deriveKey"]
    );

    return window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: 100000,
        hash: "SHA-256"
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );
  }

  static async encrypt(data: string, key: CryptoKey): Promise<{ ciphertext: string, iv: string }> {
    const encoder = new TextEncoder();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    
    const encryptedBuffer = await window.crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: iv
      },
      key,
      encoder.encode(data)
    );

    const ciphertextArray = Array.from(new Uint8Array(encryptedBuffer));
    const ciphertextBase64 = btoa(String.fromCharCode.apply(null, ciphertextArray));
    const ivBase64 = btoa(String.fromCharCode.apply(null, Array.from(iv)));

    return { ciphertext: ciphertextBase64, iv: ivBase64 };
  }

  static async decrypt(ciphertextBase64: string, ivBase64: string, key: CryptoKey): Promise<string> {
    const decoder = new TextDecoder();
    
    const ciphertextStr = atob(ciphertextBase64);
    const ciphertext = new Uint8Array(ciphertextStr.length);
    for (let i = 0; i < ciphertextStr.length; i++) {
        ciphertext[i] = ciphertextStr.charCodeAt(i);
    }

    const ivStr = atob(ivBase64);
    const iv = new Uint8Array(ivStr.length);
    for (let i = 0; i < ivStr.length; i++) {
        iv[i] = ivStr.charCodeAt(i);
    }

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv
      },
      key,
      ciphertext
    );

    return decoder.decode(decryptedBuffer);
  }

  static arrayBufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  static base64ToArrayBuffer(base64: string): Uint8Array {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes;
  }

  static async runSelfTest(): Promise<boolean> {
    try {
      const pin = "test-passphrase-88!";
      const payload = "SECRET_DATA_123";
      
      const salt = new Uint8Array(16);
      window.crypto.getRandomValues(salt);
      const key1 = await this.deriveKey(pin, salt);
      const enc1 = await this.encrypt(payload, key1);
      
      const decrypted1 = await this.decrypt(enc1.ciphertext, enc1.iv, key1);
      if (decrypted1 !== payload) throw new Error("Decryption payload mismatch");
      
      const enc2 = await this.encrypt(payload, key1);
      if (enc1.iv === enc2.iv) throw new Error("IV reuse detected");
      if (enc1.ciphertext === enc2.ciphertext) throw new Error("Ciphertext identical for same payload (IV reuse/failure)");
      
      const wrongPin = "wrong-passphrase";
      const keyWrong = await this.deriveKey(wrongPin, salt);
      let failedAsExpected = false;
      try {
        await this.decrypt(enc1.ciphertext, enc1.iv, keyWrong);
      } catch (e) {
        failedAsExpected = true;
      }
      if (!failedAsExpected) throw new Error("Wrong PIN successfully decrypted data!");
      
      console.log("[CryptoService] Self-Test Passed ✔️");
      return true;
    } catch (e) {
      console.error("[CryptoService] Self-Test Failed ❌", e);
      return false;
    }
  }
}
