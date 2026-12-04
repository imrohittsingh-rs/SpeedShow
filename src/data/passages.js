import { easyPassages } from "./easy.js";
import { mediumPassages } from "./medium.js";
import { hardPassages } from "./hard.js";

const passagesByLevel = {
  easy: easyPassages,
  medium: mediumPassages,
  hard: hardPassages,
};

export function getFallbackPassage(level = "easy") {
  const passages = passagesByLevel[level] ?? easyPassages;
  return passages[Math.floor(Math.random() * passages.length)].text;
}
