export const BANK_INFO = {
  bankName: "BIDV - Chi nhánh Thăng Long",
  bankShortName: "BIDV",
  bankBin: "970418",
  accountNumber: "2206481581",
  accountHolder: "NGUYEN THI MINH HUE",
  localQrImagePath: "/images/vietqr-bidv-nguyen-thi-minh-hue.jpg",
};

/**
 * Returns dynamic VietQR image URL for instant scanning
 */
export function getVietQRUrl(amount: number, addInfo: string): string {
  const safeAmount = Math.max(0, Math.round(amount));
  const encodedInfo = encodeURIComponent(addInfo);
  const encodedName = encodeURIComponent(BANK_INFO.accountHolder);
  return `https://img.vietqr.io/image/${BANK_INFO.bankShortName}-${BANK_INFO.accountNumber}-compact2.png?amount=${safeAmount}&addInfo=${encodedInfo}&accountName=${encodedName}`;
}
