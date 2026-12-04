import { useCallback, useEffect, useRef, useState } from "react";
import { PikaIcon } from "@pikaicons/react";
import { ClockIcon, GithubIcon, RefreshIcon } from "@pikaicons/core-free";
import { getFallbackPassage } from "./data/passages.js";

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function App() {
  const [duration, setDuration] = useState(1);
  const [difficulty, setDifficulty] = useState("easy");
  const [timeLeft, setTimeLeft] = useState(60);
  const [quote, setQuote] = useState("");
  const [typed, setTyped] = useState("");
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [results, setResults] = useState(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const totalsRef = useRef({ correct: 0, incorrect: 0 });
  const quoteRef = useRef(quote);
  const typedRef = useRef(typed);

  useEffect(() => {
    quoteRef.current = quote;
  }, [quote]);
  useEffect(() => {
    typedRef.current = typed;
  }, [typed]);

  const loadQuote = useCallback(
    (level = difficulty) => setQuote(getFallbackPassage(level)),
    [difficulty],
  );

  useEffect(() => {
    loadQuote();
    return () => clearInterval(timerRef.current);
  }, [loadQuote]);

  useEffect(() => {
    if (!running) return undefined;
    timerRef.current = setInterval(() => {
      setTimeLeft((remaining) => {
        if (remaining <= 1) {
          clearInterval(timerRef.current);
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return remaining - 1;
      });
      setSecondsElapsed((elapsed) => elapsed + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running]);

  useEffect(() => {
    if (!finished) return;
    const currentCorrect = [...typedRef.current].filter(
      (char, index) => char === quoteRef.current[index],
    ).length;
    const correct = totalsRef.current.correct + currentCorrect;
    const incorrect =
      totalsRef.current.incorrect + typedRef.current.length - currentCorrect;
    const total = correct + incorrect;
    const minutes = secondsElapsed / 60;
    setResults({
      wpm: minutes > 0 ? Math.round(total / 5 / minutes) : 0,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
      correct,
      incorrect,
    });
  }, [finished, secondsElapsed]);

  const resetGame = useCallback(
    (nextDuration = duration, nextDifficulty = difficulty) => {
      clearInterval(timerRef.current);
      timerRef.current = null;
      setRunning(false);
      setFinished(false);
      setResults(null);
      setTyped("");
      totalsRef.current = { correct: 0, incorrect: 0 };
      setSecondsElapsed(0);
      setTimeLeft(nextDuration * 60);
      loadQuote(nextDifficulty);
      requestAnimationFrame(() => inputRef.current?.focus());
    },
    [difficulty, duration, loadQuote],
  );

  function handleChange(event) {
    if (finished) return;
    const value = event.target.value.slice(0, quote.length);
    setTyped(value);
    if (!running && value.length > 0) setRunning(true);
    if (value.length === quote.length && quote.length > 0) {
      const correct = [...value].filter(
        (char, index) => char === quote[index],
      ).length;
      totalsRef.current.correct += correct;
      totalsRef.current.incorrect += value.length - correct;
      setTyped("");
      loadQuote();
    }
  }

  function handleDurationChange(event) {
    const next = Number(event.target.value);
    setDuration(next);
    resetGame(next, difficulty);
  }

  function handleDifficultyChange(event) {
    const next = event.target.value;
    setDifficulty(next);
    resetGame(duration, next);
  }

  const timeExpired = timeLeft === 0;
  const displayedResults = results ?? {
    wpm: 0,
    accuracy: 0,
    correct: 0,
    incorrect: 0,
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-[#2c2e31] px-5 pb-24 pt-44 font-mono text-[#d1d0c5]">
      <header className="fixed inset-x-0 top-0 z-10 flex flex-col items-center border-b border-[#e2b714]/10 bg-gradient-to-b from-[#1e1e1e]/95 via-[#1e1e1e]/60 to-transparent px-5 py-5">
        <h1 className="bg-gradient-to-r from-[#e2b714] via-[#f5f1dc] to-[#e2b714] bg-clip-text text-center text-3xl font-black tracking-[0.2em] text-transparent sm:text-4xl">
          TYPE MASTER
        </h1>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
          <label className="sr-only" htmlFor="duration">
            Test duration
          </label>
          <select
            id="duration"
            value={duration}
            onChange={handleDurationChange}
            className="cursor-pointer rounded-lg border border-[#3e4246] bg-[#323437] px-4 py-2 text-sm text-[#e2b714] outline-none transition hover:border-[#e2b714] focus:border-[#e2b714]"
          >
            {[1, 5, 10, 15].map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} min
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="difficulty">
            Typing difficulty
          </label>
          <select
            id="difficulty"
            value={difficulty}
            onChange={handleDifficultyChange}
            className="cursor-pointer rounded-lg border border-[#3e4246] bg-[#323437] px-4 py-2 text-sm capitalize text-[#e2b714] outline-none transition hover:border-[#e2b714] focus:border-[#e2b714]"
          >
            {["easy", "medium", "hard"].map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
          <p
            className="flex items-center gap-2 text-lg font-semibold tabular-nums text-[#e2b714] sm:text-xl"
            aria-live="polite"
          >
            <PikaIcon icon={ClockIcon} size={19} aria-label="Time remaining" />
            Time: {formatTime(timeLeft)}
          </p>
        </div>
      </header>

      <main className="w-full max-w-5xl">
        <section
          className="rounded-2xl border border-[#e2b714]/15 bg-[#323437]/60 p-6 shadow-2xl shadow-black/10 sm:p-8"
          aria-label="Typing passage"
        >
          <p
            className="break-words text-xl leading-relaxed tracking-wide sm:text-2xl"
            aria-live="polite"
          >
            {quote ? (
              [...quote].map((char, index) => {
                let status = "text-[#777a7c]";
                if (index < typed.length)
                  status =
                    typed[index] === char
                      ? "text-[#75bc67]"
                      : "rounded-sm bg-[#ca4754]/15 text-[#ed6673]";
                return (
                  <span className={status} key={`${index}-${char}`}>
                    {char}
                  </span>
                );
              })
            ) : (
              <span className="text-sm">Loading passage…</span>
            )}
          </p>
        </section>

        <label className="sr-only" htmlFor="typing-input">
          Type the passage shown above
        </label>
        <textarea
          ref={inputRef}
          id="typing-input"
          className="mt-5 h-36 w-full resize-none rounded-xl border-2 border-[#3e4246] bg-[#323437] p-4 text-base text-[#d1d0c5] outline-none transition focus:border-[#e2b714] focus:shadow-[0_0_0_3px_rgba(226,183,20,0.08)] disabled:opacity-55 sm:text-lg"
          placeholder="Start typing here…"
          value={typed}
          onChange={handleChange}
          onKeyDown={(event) => {
            if (
              ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
                event.key,
              )
            )
              event.preventDefault();
          }}
          disabled={finished || !quote}
          autoFocus
          spellCheck="false"
          autoCapitalize="off"
          autoComplete="off"
        />
        <div className="mt-3 flex items-center justify-between text-sm text-[#777a7c]">
          <span>
            {running
              ? "Test in progress"
              : finished
                ? "Test complete"
                : "Choose a duration and start typing"}
          </span>
          <span>
            {typed.length} / {quote.length}
          </span>
        </div>
      </main>

      <footer className="fixed inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-[#2c2e31] via-[#2c2e31]/90 to-transparent px-4 py-5 text-center text-xs text-[#777a7c] sm:text-sm">
        <span>© 2026 Type Master · Developed by</span>
        <PikaIcon icon={GithubIcon} size={18} aria-label="GitHub" />
        <span className="text-[#c59a00]">@imrohittsingh-rs</span>
      </footer>

      <div
        className={`fixed inset-0 z-[19] bg-black/55 transition-opacity duration-300 ${finished ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden="true"
      />
      <aside
        className={`fixed inset-x-0 bottom-0 z-20 flex min-h-[70vh] w-full flex-col items-center justify-center border-t-2 border-[#e2b714] bg-[#323437] p-8 text-center transition-transform duration-500 sm:inset-y-0 sm:left-auto sm:right-0 sm:min-h-0 sm:w-[380px] sm:border-l-2 sm:border-t-0 ${finished ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-x-full"}`}
        aria-hidden={!finished}
        aria-labelledby="results-title"
      >
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#777a7c]">
          Your session
        </p>
        <h2
          id="results-title"
          className="mb-8 text-2xl font-bold text-[#e2b714]"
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
            <div className="rounded-xl bg-[#2c2e31] p-4" key={label}>
              <p className="text-xs text-[#777a7c]">{label}</p>
              <p className="mt-2 text-3xl font-bold tabular-nums text-[#e2b714]">
                {value}
              </p>
            </div>
          ))}
        </div>
        <button
          className="mt-8 w-full rounded-lg bg-[#e2b714] px-5 py-3 font-bold text-[#2c2e31] transition hover:bg-[#d1d0c5] active:scale-[0.98]"
          onClick={() => resetGame()}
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
    </div>
  );
}
