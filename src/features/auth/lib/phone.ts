/** "+963912345678" -> "+963 *** *** **8": show the country code and the last digit only. */
export function maskPhone(phone: string): string {
  const match = /^(\+\d{1,3})(\d+)$/.exec(phone);
  if (!match) return phone;
  const [, code, national] = match;
  const hidden = "*".repeat(national.length - 1) + national.slice(-1);
  return `${code} ${hidden.replace(/(.{3})(?=.)/g, "$1 ")}`;
}

export function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}
