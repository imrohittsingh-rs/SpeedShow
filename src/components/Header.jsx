import Timer from "./Timer.jsx";

export default function Header({
  duration,
  difficulty,
  timeLeft,
  onDurationChange,
  onDifficultyChange,
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-10 px-4 pt-6 sm:px-6 sm:pt-8">
      <nav
        aria-label="Typing test settings"
        className="mx-auto flex w-full max-w-[1180px] flex-wrap items-center justify-center gap-3 sm:gap-5"
      >
        <div className="flex h-11 min-w-44 items-center justify-center rounded-xl bg-[#292b2e] px-6 sm:flex-1 sm:justify-start">
          <h1 className="text-sm font-bold tracking-[0.2em] text-[#d1d0c5]">
            TYPE MASTER
          </h1>
        </div>

        <div className="flex h-11 items-center gap-1 rounded-xl bg-[#292b2e] p-1 sm:flex-[1.8]">
          <span className="px-3 text-xs font-semibold uppercase tracking-wider text-[#777a7c]">
            Time
          </span>
          <div className="flex flex-1 items-center gap-0.5">
            {[1, 5, 10, 15].map((minutes) => (
              <button
                key={minutes}
                type="button"
                aria-pressed={duration === minutes}
                onClick={() => onDurationChange(minutes)}
                className={`cursor-pointer rounded-lg px-2.5 py-2 text-xs transition sm:px-3 ${duration === minutes ? "bg-[#37393c] font-semibold text-[#e2b714]" : "text-[#777a7c] hover:text-[#d1d0c5]"}`}
              >
                {minutes} min
              </button>
            ))}
          </div>
          <div className="border-l border-white/5 pl-3 pr-2">
            <Timer timeLeft={timeLeft} />
          </div>
        </div>

        <div className="flex h-11 items-center gap-1 rounded-xl bg-[#292b2e] p-1 sm:flex-1">
          <span className="px-3 text-xs font-semibold uppercase tracking-wider text-[#777a7c]">
            Level
          </span>
          {["easy", "medium", "hard"].map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={difficulty === level}
              onClick={() => onDifficultyChange(level)}
              className={`cursor-pointer rounded-lg px-3 py-2 text-xs capitalize transition ${difficulty === level ? "bg-[#37393c] font-semibold text-[#e2b714]" : "text-[#777a7c] hover:text-[#d1d0c5]"}`}
            >
              {level}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
