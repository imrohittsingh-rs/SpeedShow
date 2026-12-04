import { useCallback, useEffect, useRef, useState } from "react";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Results from "./components/Results.jsx";
import TypingArea from "./components/TypingArea.jsx";
import { getFallbackPassage } from "./data/passages.js";

export default function App() {
  const [duration, setDuration] = useState(15);
  const [difficulty, setDifficulty] = useState("easy");
  const [timeLeft, setTimeLeft] = useState(15);
  const [quote, setQuote] = useState("");
  const [typed, setTyped] = useState("");
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [results, setResults] = useState(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const totalsRef = useRef({
    correct: 0,
    incorrect: 0,
    keystrokes: 0,
    correctKeystrokes: 0,
  });
  const intervalStatsRef = useRef({ typed: 0, errors: 0, active: false });
  const historyRef = useRef([]);
  const secondsRef = useRef(0);
  const afkSecondsRef = useRef(0);
  const timeLeftRef = useRef(15);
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

  const finalizeResults = useCallback((elapsedSeconds) => {
    const currentCorrect = [...typedRef.current].filter(
      (char, index) => char === quoteRef.current[index],
    ).length;
    const correct = totalsRef.current.correct + currentCorrect;
    const incorrect =
      totalsRef.current.incorrect + typedRef.current.length - currentCorrect;
    const total = correct + incorrect;
    const minutes = elapsedSeconds / 60;
    const wpm = minutes > 0 ? Math.round(correct / 5 / minutes) : 0;
    const raw = minutes > 0 ? Math.round(total / 5 / minutes) : 0;
    const totalKeystrokes = totalsRef.current.keystrokes;
    const accuracy =
      totalKeystrokes > 0
        ? Math.round(
            (totalsRef.current.correctKeystrokes / totalKeystrokes) * 100,
          )
        : total > 0
          ? Math.round((correct / total) * 100)
          : 0;

    const bursts = historyRef.current.map((point) => point.burst);
    const meanBurst =
      bursts.length > 0
        ? bursts.reduce((sum, val) => sum + val, 0) / bursts.length
        : 0;
    const variance =
      bursts.length > 0
        ? bursts.reduce((sum, val) => sum + (val - meanBurst) ** 2, 0) /
          bursts.length
        : 0;
    const consistency =
      meanBurst > 0
        ? Math.max(
            0,
            Math.min(
              100,
              Math.round(100 * (1 - Math.sqrt(variance) / meanBurst)),
            ),
          )
        : 0;

    setResults({
      wpm,
      raw,
      accuracy,
      correct,
      incorrect,
      consistency,
      seconds: elapsedSeconds,
      afkSeconds: afkSecondsRef.current,
      history: [...historyRef.current],
    });
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    timerRef.current = setInterval(() => {
      const nextSecond = secondsRef.current + 1;
      secondsRef.current = nextSecond;

      const currentCorrect = [...typedRef.current].filter(
        (char, index) => char === quoteRef.current[index],
      ).length;
      const correctTotal = totalsRef.current.correct + currentCorrect;
      const totalTypedChars =
        totalsRef.current.correct +
        totalsRef.current.incorrect +
        typedRef.current.length;
      const minutes = nextSecond / 60;
      const wpmAtSec = minutes > 0 ? Math.round(correctTotal / 5 / minutes) : 0;
      const rawAtSec =
        minutes > 0 ? Math.round(totalTypedChars / 5 / minutes) : 0;
      const burstAtSec = Math.round((intervalStatsRef.current.typed / 5) * 60);
      const errorsAtSec = intervalStatsRef.current.errors;

      if (!intervalStatsRef.current.active) {
        afkSecondsRef.current += 1;
      }

      historyRef.current.push({
        second: nextSecond,
        wpm: wpmAtSec,
        raw: rawAtSec,
        burst: burstAtSec,
        errors: errorsAtSec,
      });
      intervalStatsRef.current = { typed: 0, errors: 0, active: false };

      const nextRemaining = Math.max(0, timeLeftRef.current - 1);
      timeLeftRef.current = nextRemaining;
      setTimeLeft(nextRemaining);

      if (nextRemaining === 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        finalizeResults(nextSecond);
        setRunning(false);
        setFinished(true);
      }
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [finalizeResults, running]);

  const clearSessionState = useCallback((nextDuration) => {
    clearInterval(timerRef.current);
    timerRef.current = null;
    setRunning(false);
    setFinished(false);
    setResults(null);
    setTyped("");
    totalsRef.current = {
      correct: 0,
      incorrect: 0,
      keystrokes: 0,
      correctKeystrokes: 0,
    };
    intervalStatsRef.current = { typed: 0, errors: 0, active: false };
    historyRef.current = [];
    secondsRef.current = 0;
    afkSecondsRef.current = 0;
    timeLeftRef.current = nextDuration;
    setTimeLeft(nextDuration);
  }, []);

  const resetGame = useCallback(
    (nextDuration = duration, nextDifficulty = difficulty) => {
      clearSessionState(nextDuration);
      loadQuote(nextDifficulty);
      requestAnimationFrame(() => inputRef.current?.focus());
    },
    [clearSessionState, difficulty, duration, loadQuote],
  );

  const repeatGame = useCallback(() => {
    clearSessionState(duration);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [clearSessionState, duration]);

  const updateTypedValue = useCallback(
    (rawValue) => {
      if (finished) return;
      const prev = typedRef.current;
      const value = rawValue.slice(0, quote.length);

      if (value !== prev) {
        intervalStatsRef.current.active = true;
      }

      if (value.length > prev.length) {
        for (let i = prev.length; i < value.length; i += 1) {
          totalsRef.current.keystrokes += 1;
          intervalStatsRef.current.typed += 1;
          if (value[i] === quote[i]) {
            totalsRef.current.correctKeystrokes += 1;
          } else {
            intervalStatsRef.current.errors += 1;
          }
        }
      }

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
    },
    [finished, loadQuote, quote, running],
  );

  function handleChange(event) {
    updateTypedValue(event.target.value);
  }

  function handleDurationChange(value) {
    const next = Number(value);
    setDuration(next);
    resetGame(next, difficulty);
  }

  function handleDifficultyChange(value) {
    const next = value;
    setDifficulty(next);
    resetGame(duration, next);
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-bg px-5 pb-24 pt-44 font-mono text-text">
      <Header
        duration={duration}
        difficulty={difficulty}
        timeLeft={timeLeft}
        onDurationChange={handleDurationChange}
        onDifficultyChange={handleDifficultyChange}
        onHome={() => resetGame()}
      />
      {finished ? (
        <Results
          results={results}
          duration={duration}
          difficulty={difficulty}
          onNextTest={() => resetGame()}
          onRepeatTest={repeatGame}
          timeExpired={timeLeft === 0}
        />
      ) : (
        <TypingArea
          quote={quote}
          typed={typed}
          inputRef={inputRef}
          finished={finished}
          running={running}
          onChange={handleChange}
          onTypeValue={updateTypedValue}
          onReset={() => resetGame()}
        />
      )}
      <Footer />
    </div>
  );
}
