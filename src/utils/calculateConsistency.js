/**
 * Calculates typing speed consistency (0-100) across per-second burst WPM samples
 * using coefficient of variation: round(100 * (1 - stdDev / mean)).
 */
export function calculateConsistency(burstSamples) {
  if (!Array.isArray(burstSamples) || burstSamples.length === 0) {
    return 0;
  }

  const validSamples = burstSamples.filter((value) => Number.isFinite(value));
  if (validSamples.length === 0) {
    return 0;
  }

  const meanBurst =
    validSamples.reduce((sum, val) => sum + val, 0) / validSamples.length;
  if (meanBurst <= 0) {
    return 0;
  }

  const variance =
    validSamples.reduce((sum, val) => sum + (val - meanBurst) ** 2, 0) /
    validSamples.length;

  return Math.max(
    0,
    Math.min(100, Math.round(100 * (1 - Math.sqrt(variance) / meanBurst))),
  );
}

export default calculateConsistency;
