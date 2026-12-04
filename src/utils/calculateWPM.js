const CHARS_PER_WORD = 5;
const SECONDS_PER_MINUTE = 60;

/**
 * Computes words per minute using the standard 5-characters-per-word rule.
 */
function computeWordsPerMinute(charCount, elapsedSeconds) {
  if (
    !Number.isFinite(charCount) ||
    !Number.isFinite(elapsedSeconds) ||
    charCount <= 0 ||
    elapsedSeconds <= 0
  ) {
    return 0;
  }

  return Math.round(
    (charCount / CHARS_PER_WORD / elapsedSeconds) * SECONDS_PER_MINUTE,
  );
}

/**
 * Calculates net WPM from correctly typed characters and elapsed seconds.
 */
export function calculateWPM(correctChars, elapsedSeconds) {
  return computeWordsPerMinute(correctChars, elapsedSeconds);
}

/**
 * Calculates raw WPM (including mistyped characters) from total typed characters and elapsed seconds.
 */
export function calculateRawWPM(totalChars, elapsedSeconds) {
  return computeWordsPerMinute(totalChars, elapsedSeconds);
}

/**
 * Calculates burst WPM for a short sampling window (default 1 second).
 */
export function calculateBurstWPM(charsTypedInWindow, windowSeconds = 1) {
  return computeWordsPerMinute(charsTypedInWindow, windowSeconds);
}

export default calculateWPM;
