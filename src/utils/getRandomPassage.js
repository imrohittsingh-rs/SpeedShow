import { easyPassages } from "../data/easy.js";
import { mediumPassages } from "../data/medium.js";
import { hardPassages } from "../data/hard.js";

const passagesByLevel = {
  easy: easyPassages,
  medium: mediumPassages,
  hard: hardPassages,
};

/**
 * Selects a random passage text for the requested difficulty level,
 * avoiding an immediate repeat when `previousText` is provided.
 */
export function getRandomPassage(level = "easy", previousText = "") {
  const passages = passagesByLevel[level] ?? easyPassages;
  if (passages.length === 0) return "";
  if (passages.length === 1) return passages[0].text;

  let nextText = passages[Math.floor(Math.random() * passages.length)].text;
  if (previousText && nextText === previousText) {
    const alternatives = passages.filter((item) => item.text !== previousText);
    if (alternatives.length > 0) {
      nextText =
        alternatives[Math.floor(Math.random() * alternatives.length)].text;
    }
  }

  return nextText;
}

export default getRandomPassage;
