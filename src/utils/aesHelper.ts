// src/utils/aesHelper.ts
import crypto from "crypto";

class AESHelper {
  private static getKey(): Buffer {
    const key = process.env.AES_KEY || "";
    if (key.length !== 32) {
      throw new Error("AES_KEY must be 32 bytes long (256-bit).");
    }
    return Buffer.from(key);
  }

  private static getIV(): Buffer {
    const iv = process.env.AES_IV || "";
    if (iv.length < 16) {
      throw new Error("AES_IV must be at least 16 bytes long.");
    }
    return Buffer.from(iv).subarray(0, 16);
  }

  /**
   * Encrypts data using AES-256-CBC
   * @param plaintext string
   * @returns base64 encoded ciphertext
   */
  public static encrypt(plaintext: string): string {
    try {
      const key = this.getKey();
      const iv = this.getIV();
      const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
      let encrypted = cipher.update(plaintext, "utf8", "base64");
      encrypted += cipher.final("base64");
      return encrypted;
    } catch (err) {
      console.error("Encryption error:", err);
      return "";
    }
  }

  /**
   * Decrypts AES-256-CBC encrypted data
   * @param encryptedText base64 encoded string
   * @returns decrypted string
   */
  public static decrypt(encryptedText: string): string {
    try {
      const key = this.getKey();
      const iv = this.getIV();
      const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
      let decrypted = decipher.update(encryptedText, "base64", "utf8");
      decrypted += decipher.final("utf8");
      return decrypted;
    } catch (err) {
      console.error("Decryption error:", err);
      return "";
    }
  }
}

export default AESHelper;
