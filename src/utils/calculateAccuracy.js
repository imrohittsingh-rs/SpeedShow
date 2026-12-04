/**
 * Counts how many characters in `typed` match `target` at the same index.
 */
export function countCorrectChars(typed, target) {
  if (
    typeof typed !== "string" ||
    typeof target !== "string" ||
    typed.length === 0 ||
    target.length === 0
  ) {
    return 0;
  }

  const limit = Math.min(typed.length, target.length);
  let correct = 0;

  for (let i = 0; i < limit; i += 1) {
    if (typed[i] === target[i]) {
      correct += 1;
    }
  }

  return correct;
}

/**
 * Calculates accuracy percentage (0-100) from correct and total counts.
 */
export function calculateAccuracy(correct, total) {
  if (
    !Number.isFinite(correct) ||
    !Number.isFinite(total) ||
    correct <= 0 ||
    total <= 0
  ) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round((correct / total) * 100)));
}

/**
 * Calculates session accuracy from keystroke totals, falling back to character totals
 * when keystroke counts are unavailable.
 */
export function calculateSessionAccuracy({
  correctKeystrokes = 0,
  totalKeystrokes = 0,
  correctChars = 0,
  totalChars = 0,
} = {}) {
  if (Number.isFinite(totalKeystrokes) && totalKeystrokes > 0) {
    return calculateAccuracy(correctKeystrokes, totalKeystrokes);
  }

  return calculateAccuracy(correctChars, totalChars);
}

export default calculateAccuracy;
