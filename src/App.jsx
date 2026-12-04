import { useCallback, useEffect, useRef, useState } from "react";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Results from "./components/Results.jsx";
import TypingArea from "./components/TypingArea.jsx";
import { getFallbackPassage } from "./data/passages.js";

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

  const updateTypedValue = useCallback(
    (rawValue) => {
      if (finished) return;
      const value = rawValue.slice(0, quote.length);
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
      />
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
      <Footer />
      <Results
        finished={finished}
        results={results}
        onRetry={() => resetGame()}
        timeExpired={timeLeft === 0}
      />
    </div>
  );
}
