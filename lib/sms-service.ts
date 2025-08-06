import twilio from "twilio";

interface SMSConfig {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
}

interface RateLimitEntry {
  count: number;
  firstAttempt: number;
}

export class SMSService {
  private config: SMSConfig;
  private client?: twilio.Twilio;
  private rateLimitMap: Map<string, RateLimitEntry>;
  private isConfiguredFlag: boolean;

  constructor() {
    this.config = {
      accountSid: process.env.TWILIO_ACCOUNT_SID!,
      authToken: process.env.TWILIO_AUTH_TOKEN!,
      phoneNumber: process.env.TWILIO_PHONE_NUMBER!,
    };

    // Check if Twilio is properly configured
    this.isConfiguredFlag = !!(
      this.config.accountSid &&
      this.config.authToken &&
      this.config.phoneNumber
    );

    // Initialize Twilio client if configured
    if (this.isConfiguredFlag) {
      this.client = twilio(this.config.accountSid, this.config.authToken);
    }

    // In-memory rate limiting (4 tries per hour per phone number)
    this.rateLimitMap = new Map();
  }

  /**
   * Send OTP via SMS or mock if not configured
   */
  async sendOTP(
    phoneNumber: string,
    otp: string,
    purpose: "login" | "signup"
  ): Promise<boolean> {
    try {
      // Check rate limiting
      if (!this.checkRateLimit(phoneNumber)) {
        throw new Error("Rate limit exceeded. Maximum 4 SMS per hour allowed.");
      }

      // If not configured, use mock mode
      if (!this.isConfiguredFlag) {
        return this.sendMockOTP(phoneNumber, otp, purpose);
      }

      // Real SMS API implementation
      return this.sendRealOTP(phoneNumber, otp, purpose);
    } catch (error: any) {
      console.error(
        `SMS OTP sending failed for ${phoneNumber}:`,
        error.response?.data || error.message
      );
      return false;
    }
  }

  /**
   * Check rate limiting (4 tries per hour per phone number)
   */
  private checkRateLimit(phoneNumber: string): boolean {
    const now = Date.now();
    const oneHour = 60 * 60 * 1000; // 1 hour in milliseconds
    const maxAttempts = 4;

    const entry = this.rateLimitMap.get(phoneNumber);

    if (!entry) {
      // First attempt
      this.rateLimitMap.set(phoneNumber, {
        count: 1,
        firstAttempt: now,
      });
      return true;
    }

    // Check if an hour has passed since first attempt
    if (now - entry.firstAttempt > oneHour) {
      // Reset counter
      this.rateLimitMap.set(phoneNumber, {
        count: 1,
        firstAttempt: now,
      });
      return true;
    }

    // Check if within limit
    if (entry.count < maxAttempts) {
      entry.count++;
      return true;
    }

    return false;
  }

  /**
   * Mock OTP sending (when SMS not configured)
   */
  private async sendMockOTP(
    phoneNumber: string,
    otp: string,
    purpose: "login" | "signup"
  ): Promise<boolean> {
    try {
      // Log OTP for testing
      console.log(`[MOCK] SMS OTP for ${phoneNumber}: ${otp}`);
      console.log(`[MOCK] Purpose: ${purpose}`);
      console.log(`[MOCK] Timestamp: ${new Date().toISOString()}`);
      console.log(
        `[MOCK] Status: Twilio SMS API not configured - using mock mode`
      );
      console.log(`[MOCK] ---`);

      // Simulate some delay like real API call
      await new Promise((resolve) => setTimeout(resolve, 100));

      return true;
    } catch (error) {
      console.error(`[MOCK] OTP logging failed for ${phoneNumber}:`, error);
      return false;
    }
  }

  /**
   * Real Twilio SMS API implementation
   */
  private async sendRealOTP(
    phoneNumber: string,
    otp: string,
    purpose: "login" | "signup"
  ): Promise<boolean> {
    try {
      // Format phone number for international format
      const formattedNumber = this.formatPhoneNumber(phoneNumber);

      // Create message
      const message = `Your RedyTable OTP is ${otp}. Ignore if you didn't request an OTP.`;

      // Send SMS via Twilio
      const result = await this.client!.messages.create({
        body: message,
        from: this.config.phoneNumber,
        to: formattedNumber,
      });

      console.log(
        `SMS OTP sent successfully to ${phoneNumber} for ${purpose}. SID: ${result.sid}`
      );
      return true;
    } catch (error: any) {
      console.error(
        `Twilio SMS OTP sending failed for ${phoneNumber}:`,
        error.message || error
      );
      return false;
    }
  }

  /**
   * Format phone number for Twilio API (international format)
   */
  private formatPhoneNumber(phoneNumber: string): string {
    // Remove any non-digit characters
    let cleaned = phoneNumber.replace(/\D/g, "");

    // If it's a 10-digit Indian number, add +91
    if (cleaned.length === 10) {
      return `+91${cleaned}`;
    }

    // If it's 12 digits and starts with 91, add +
    if (cleaned.length === 12 && cleaned.startsWith("91")) {
      return `+${cleaned}`;
    }

    // If it doesn't start with +, add +
    if (!phoneNumber.startsWith("+")) {
      return `+${cleaned}`;
    }

    return phoneNumber;
  }

  /**
   * Check if SMS service is configured
   */
  isConfigured(): boolean {
    return this.isConfiguredFlag;
  }

  /**
   * Get configuration status for debugging
   */
  getConfigStatus(): {
    configured: boolean;
    hasAccountSid: boolean;
    hasAuthToken: boolean;
    hasPhoneNumber: boolean;
    phoneNumber: string;
  } {
    return {
      configured: this.isConfiguredFlag,
      hasAccountSid: !!this.config.accountSid,
      hasAuthToken: !!this.config.authToken,
      hasPhoneNumber: !!this.config.phoneNumber,
      phoneNumber: this.config.phoneNumber || "Not configured",
    };
  }

  /**
   * Get rate limit info for a phone number
   */
  getRateLimitInfo(phoneNumber: string): {
    attempts: number;
    remaining: number;
    resetTime: number;
  } {
    const entry = this.rateLimitMap.get(phoneNumber);
    const maxAttempts = 4;
    const oneHour = 60 * 60 * 1000;

    if (!entry) {
      return {
        attempts: 0,
        remaining: maxAttempts,
        resetTime: Date.now() + oneHour,
      };
    }

    const timeElapsed = Date.now() - entry.firstAttempt;
    const resetTime = entry.firstAttempt + oneHour;

    if (timeElapsed > oneHour) {
      return {
        attempts: 0,
        remaining: maxAttempts,
        resetTime: Date.now() + oneHour,
      };
    }

    return {
      attempts: entry.count,
      remaining: Math.max(0, maxAttempts - entry.count),
      resetTime,
    };
  }
}

// Singleton instance
export const smsService = new SMSService();
