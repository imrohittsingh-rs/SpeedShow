import { PikaIcon } from "@pikaicons/react";
import { ClockIcon } from "@pikaicons/core-free";

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function Timer({ timeLeft }) {
  return (
    <p
      className="flex items-center gap-2 text-lg font-semibold tabular-nums text-[#e2b714] sm:text-xl"
      aria-live="polite"
    >
      <PikaIcon icon={ClockIcon} size={19} aria-label="Time remaining" />
      Time: {formatTime(timeLeft)}
    </p>
  );
}
