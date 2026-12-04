import { PikaIcon } from "@pikaicons/react";
import { ClockSolidIcon } from "@pikaicons/core-free";
import { formatTime } from "../utils/formatTime.js";

export default function Timer({ timeLeft }) {
  return (
    <p
      className="flex items-center gap-2 text-lg font-semibold tabular-nums text-accent sm:text-xl"
      aria-live="polite"
    >
      <PikaIcon
        icon={ClockSolidIcon}
        size={19}
        className="shrink-0"
        aria-hidden="true"
      />
      Time: {formatTime(timeLeft)}
    </p>
  );
}
