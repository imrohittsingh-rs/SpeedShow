import Timer from "./Timer.jsx";
import logo from "../../assets/logo.png";

export default function Header({
  duration,
  difficulty,
  timeLeft,
  onDurationChange,
  onDifficultyChange,
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-10 min-h-44 bg-header px-3 sm:px-6">
      <div className="mx-auto flex h-[70px] max-w-[1180px] items-center">
        <div className="flex items-center gap-3">
          <img
            src={logo}
            alt="logo"
            className="block h-12 w-12 shrink-0 rounded-md object-cover"
          />
          <h1 className="font-display text-[1.65rem] font-semibold tracking-tight text-text">
            SpeedShow
          </h1>
        </div>
      </div>

      <nav
        aria-label="Typing test settings"
        className="mx-auto flex w-full max-w-[1050px] flex-wrap items-center justify-center gap-2 pb-5 pt-[20px] sm:gap-5"
      >
        <div className="flex h-11 items-center gap-0.5 rounded-xl bg-surface p-1 sm:gap-1">
          <span className="px-2 text-xs font-semibold text-muted sm:px-3">
            Time
          </span>
          {[1, 5, 10, 15].map((minutes) => (
            <button
              key={minutes}
              type="button"
              aria-pressed={duration === minutes}
              onClick={() => onDurationChange(minutes)}
              className={`cursor-pointer rounded-lg px-2 py-2 text-xs transition sm:px-3 ${duration === minutes ? "bg-surface-active font-semibold text-accent" : "text-muted hover:text-text"}`}
            >
              <span className="sm:hidden">{minutes}m</span>
              <span className="hidden sm:inline">{minutes} min</span>
            </button>
          ))}
          <div className="ml-1 border-l border-white/5 pl-2 sm:pl-3">
            <Timer timeLeft={timeLeft} />
          </div>
        </div>

        <div className="flex h-11 items-center gap-1 rounded-xl bg-surface p-1">
          <span className="px-2 text-xs font-semibold text-muted sm:px-3">
            Level
          </span>
          {["easy", "medium", "hard"].map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={difficulty === level}
              onClick={() => onDifficultyChange(level)}
              className={`cursor-pointer rounded-lg px-3 py-2 text-xs capitalize transition ${difficulty === level ? "bg-surface-active font-semibold text-accent" : "text-muted hover:text-text"}`}
            >
              {level}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
