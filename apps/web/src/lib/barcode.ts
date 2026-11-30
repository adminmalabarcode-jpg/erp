/** EAN-13 helpers for item barcodes. */

const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const R = L.map((p) => p.replace(/./g, (b) => (b === "0" ? "1" : "0")));
const G = R.map((p) => p.split("").reverse().join(""));
const PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];

/** Check digit for the first 12 digits of an EAN-13. */
export function ean13CheckDigit(first12: string): number {
  const sum = first12.split("").reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10;
}

export function isValidEan13(code: string): boolean {
  return /^\d{13}$/.test(code) && ean13CheckDigit(code.slice(0, 12)) === Number(code[12]);
}

/** 95-module bar pattern ("1" = bar) for drawing an EAN-13. Returns null when the code is invalid. */
export function ean13Bars(code: string): string | null {
  if (!isValidEan13(code)) return null;
  const parity = PARITY[Number(code[0])];
  let bits = "101";
  for (let i = 1; i <= 6; i++) bits += (parity[i - 1] === "L" ? L : G)[Number(code[i])];
  bits += "01010";
  for (let i = 7; i <= 12; i++) bits += R[Number(code[i])];
  return bits + "101";
}

/** New in-house barcode from a company prefix and a running number. */
export function generateEan13(prefix: string, serial: number): string {
  const body = (prefix + String(serial).padStart(12 - prefix.length, "0")).slice(0, 12);
  return body + ean13CheckDigit(body);
}
