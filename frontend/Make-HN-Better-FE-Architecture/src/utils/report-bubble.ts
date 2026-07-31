export function getBubbleDiameter(interestCount: number): number {
  return Math.min(64, Math.max(28, 28 + 4 * Math.sqrt(Math.max(0, interestCount))));
}
