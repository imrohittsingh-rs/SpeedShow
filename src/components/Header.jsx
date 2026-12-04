import Timer from "./Timer.jsx";
import TooltipBadge from "./TooltipBadge.jsx";
import logo from "../../assets/logo.png";
import { PikaIcon } from "@pikaicons/react";
import { GithubIcon } from "@pikaicons/core-free";

export default function Header({
  duration,
  difficulty,
  timeLeft,
  onDurationChange,
  onDifficultyChange,
  onHome,
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-10 min-h-44 bg-bg px-3 sm:px-6">
      <div className="mx-auto flex h-[70px] max-w-[1180px] items-center justify-between">
        <a
          href="/"
          aria-label="SpeedShow home"
          onClick={(event) => {
            if (
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey
            ) {
              event.preventDefault();
              onHome?.();
            }
          }}
          className="group relative flex cursor-pointer items-center gap-3"
        >
          <img
            src={logo}
            alt="logo"
            className="block h-12 w-12 shrink-0 object-cover"
          />
          <h1 className="font-display text-[1.65rem] font-semibold tracking-tight text-text -mt-1.5">
            Speed<span className="text-accent">Show</span>
          </h1>
          <TooltipBadge label="Home" />
        </a>
        <a
          href="https://github.com/imrohittsingh-rs/TypeMaster"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          className="group relative flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-text transition hover:text-accent"
        >
          <PikaIcon icon={GithubIcon} size={18} aria-hidden="true" />
          <TooltipBadge label="GitHub" align="right" />
        </a>
      </div>

      <nav
        aria-label="Typing test settings"
        className="mx-auto flex w-full max-w-[1050px] flex-wrap items-center justify-center gap-2 pb-5 pt-[20px] sm:gap-5"
      >
        <div className="flex h-11 items-center gap-0.5 rounded-xl bg-surface p-1 sm:gap-1">
          <span className="px-2 text-xs font-semibold text-muted sm:px-3">
            Time
          </span>
          {[15, 30, 60, 120].map((seconds) => (
            <button
              key={seconds}
              type="button"
              aria-pressed={duration === seconds}
              onClick={() => onDurationChange(seconds)}
              className={`cursor-pointer rounded-lg px-2 py-2 text-xs transition sm:px-3 ${duration === seconds ? "bg-surface-active font-semibold text-accent" : "text-muted hover:text-text"}`}
            >
              {seconds}s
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
