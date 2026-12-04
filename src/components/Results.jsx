import { PikaIcon } from "@pikaicons/react";
import { RefreshIcon } from "@pikaicons/core-free";

export default function Results({ finished, results, onRetry, timeExpired }) {
  const displayedResults = results ?? {
    wpm: 0,
    accuracy: 0,
    correct: 0,
    incorrect: 0,
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-[19] bg-black/55 transition-opacity duration-300 ${finished ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden="true"
      />
      <aside
        className={`fixed inset-x-0 bottom-0 z-20 flex min-h-[70vh] w-full flex-col items-center justify-center border-t-2 border-accent bg-panel p-8 text-center transition-transform duration-500 sm:inset-y-0 sm:left-auto sm:right-0 sm:min-h-0 sm:w-[380px] sm:border-l-2 sm:border-t-0 ${finished ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-x-full"}`}
        aria-hidden={!finished}
        aria-labelledby="results-title"
      >
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-muted">
          Your session
        </p>
        <h2
          id="results-title"
          className="mb-8 text-2xl font-bold text-accent"
        >
          Test Results
        </h2>
        <div className="grid w-full grid-cols-2 gap-3">
          {[
            ["WPM", displayedResults.wpm],
            ["Accuracy", `${displayedResults.accuracy}%`],
            ["Correct", displayedResults.correct],
            ["Incorrect", displayedResults.incorrect],
          ].map(([label, value]) => (
            <div className="rounded-xl bg-bg p-4" key={label}>
              <p className="text-xs text-muted">{label}</p>
              <p className="mt-2 text-3xl font-bold tabular-nums text-accent">
                {value}
              </p>
            </div>
          ))}
        </div>
        <button
          className="mt-8 w-full rounded-lg bg-accent px-5 py-3 font-bold text-bg transition hover:bg-text active:scale-[0.98]"
          onClick={onRetry}
        >
          <PikaIcon
            icon={RefreshIcon}
            size={18}
            className="mr-2 inline-block align-middle"
          />
          Try Again
        </button>
      </aside>
      {timeExpired && (
        <span className="sr-only" role="status">
          Time is up. Your results are ready.
        </span>
      )}
    </>
  );
}
