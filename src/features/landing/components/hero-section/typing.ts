export const TYPE_START_DELAY_MS = 350;
export const TYPE_SPEED_MS = 42;

export const typingDuration = (lines: readonly string[]) =>
  TYPE_START_DELAY_MS + lines.reduce((sum, line) => sum + line.length, 0) * TYPE_SPEED_MS;
