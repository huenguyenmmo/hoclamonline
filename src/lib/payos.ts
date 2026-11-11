import crypto from "crypto";

export interface PayOSWebhookPayload {
  code: string;
  desc: string;
  success: boolean;
  data: {
    orderCode: number;
    amount: number;
    description: string;
    accountNumber: string;
    reference: string;
    transactionDateTime: string;
    currency: string;
    paymentLinkId: string;
    code: string;
    desc: string;
  };
  signature: string;
}

/**
 * Verify PayOS Webhook HMAC SHA256 Signature using timing-safe comparison.
 * Fail-closed: Strictly returns false if key, signature, or data is missing or invalid.
 */
export function verifyPayOSSignature(
  data: PayOSWebhookPayload["data"] | undefined | null,
  signature: string | undefined | null,
  checksumKey: string | undefined | null
): boolean {
  if (!checksumKey || !signature || !data || typeof data !== "object") {
    return false;
  }

  try {
    const sortedData = Object.keys(data)
      .sort()
      .filter((key) => {
        const val = (data as Record<string, unknown>)[key];
        return val !== undefined && val !== null;
      })
      .map((key) => `${key}=${(data as Record<string, unknown>)[key]}`)
      .join("&");

    const computedSignature = crypto
      .createHmac("sha256", checksumKey)
      .update(sortedData)
      .digest("hex");

    const computedBuf = Buffer.from(computedSignature.toLowerCase(), "utf8");
    const receivedBuf = Buffer.from(signature.trim().toLowerCase(), "utf8");

    if (computedBuf.length !== receivedBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(computedBuf, receivedBuf);
  } catch {
    return false;
  }
}
