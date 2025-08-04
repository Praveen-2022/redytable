import axios from "axios";
import { RateLimiter } from "limiter";

interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  templateName: string;
}

export class WhatsAppService {
  private config: WhatsAppConfig;
  private rateLimiter: RateLimiter;
  private isConfiguredFlag: boolean;

  constructor() {
    this.config = {
      accessToken: process.env.WHATSAPP_ACCESS_TOKEN!,
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID!,
      templateName: "otp_verification", // Your template name
    };

    // Check if WhatsApp is properly configured
    this.isConfiguredFlag = !!(
      this.config.accessToken && this.config.phoneNumberId
    );

    // 30 messages per minute (only used when configured)
    this.rateLimiter = new RateLimiter({
      tokensPerInterval: 30,
      interval: "minute",
    });
  }

  /**
   * Send OTP via WhatsApp or mock if not configured
   */
  async sendOTP(
    phoneNumber: string,
    otp: string,
    purpose: "login" | "signup"
  ): Promise<boolean> {
    try {
      // If not configured, use mock mode
      if (!this.isConfiguredFlag) {
        return this.sendMockOTP(phoneNumber, otp, purpose);
      }

      // Real WhatsApp API implementation
      return this.sendRealOTP(phoneNumber, otp, purpose);
    } catch (error: any) {
      console.error(
        `OTP sending failed for ${phoneNumber}:`,
        error.response?.data || error.message
      );
      return false;
    }
  }

  /**
   * Mock OTP sending (when WhatsApp not configured)
   */
  private async sendMockOTP(
    phoneNumber: string,
    otp: string,
    purpose: "login" | "signup"
  ): Promise<boolean> {
    try {
      // Log OTP for testing
      console.log(`[MOCK] WhatsApp OTP for ${phoneNumber}: ${otp}`);
      console.log(`[MOCK] Purpose: ${purpose}`);
      console.log(`[MOCK] Timestamp: ${new Date().toISOString()}`);
      console.log(
        `[MOCK] Status: WhatsApp API not configured - using mock mode`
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
   * Real WhatsApp API implementation
   */
  private async sendRealOTP(
    phoneNumber: string,
    otp: string,
    purpose: "login" | "signup"
  ): Promise<boolean> {
    try {
      // Check rate limit
      const hasToken = await this.rateLimiter.tryRemoveTokens(1);
      if (!hasToken) {
        throw new Error("Rate limit exceeded. Please try again later.");
      }

      // Format phone number (remove + and add country code if needed)
      const formattedNumber = this.formatPhoneNumber(phoneNumber);

      const response = await axios.post(
        `https://graph.facebook.com/v17.0/${this.config.phoneNumberId}/messages`,
        {
          messaging_product: "whatsapp",
          to: formattedNumber,
          type: "template",
          template: {
            name: this.config.templateName,
            language: {
              code: "en",
            },
            components: [
              {
                type: "body",
                parameters: [
                  {
                    type: "text",
                    text: otp,
                  },
                  {
                    type: "text",
                    text: purpose,
                  },
                ],
              },
            ],
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.config.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log(
        `WhatsApp OTP sent successfully to ${phoneNumber} for ${purpose}`
      );
      return true;
    } catch (error: any) {
      console.error(
        `WhatsApp OTP sending failed for ${phoneNumber}:`,
        error.response?.data || error.message
      );
      return false;
    }
  }

  /**
   * Format phone number for WhatsApp API
   */
  private formatPhoneNumber(phoneNumber: string): string {
    // Remove any non-digit characters
    let cleaned = phoneNumber.replace(/\D/g, "");

    // If it's a 10-digit Indian number, add 91
    if (cleaned.length === 10) {
      cleaned = `91${cleaned}`;
    }

    // If it doesn't start with country code, assume it's Indian
    if (!cleaned.startsWith("91") && !cleaned.startsWith("1")) {
      cleaned = `91${cleaned}`;
    }

    return cleaned;
  }

  /**
   * Check if WhatsApp service is configured
   */
  isConfigured(): boolean {
    return this.isConfiguredFlag;
  }

  /**
   * Get configuration status for debugging
   */
  getConfigStatus(): {
    configured: boolean;
    hasAccessToken: boolean;
    hasPhoneNumberId: boolean;
  } {
    return {
      configured: this.isConfiguredFlag,
      hasAccessToken: !!this.config.accessToken,
      hasPhoneNumberId: !!this.config.phoneNumberId,
    };
  }
}

// Singleton instance
export const whatsappService = new WhatsAppService();
