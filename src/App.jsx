import { useCallback, useEffect, useRef, useState } from "react";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Results from "./components/Results.jsx";
import TypingArea from "./components/TypingArea.jsx";
import {
  calculateSessionAccuracy,
  countCorrectChars,
} from "./utils/calculateAccuracy.js";
import { calculateConsistency } from "./utils/calculateConsistency.js";
import {
  calculateBurstWPM,
  calculateRawWPM,
  calculateWPM,
} from "./utils/calculateWPM.js";
import { getRandomPassage } from "./utils/getRandomPassage.js";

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
    (level = difficulty) =>
      setQuote((prev) => getRandomPassage(level, prev)),
    [difficulty],
  );

  useEffect(() => {
    loadQuote();
    return () => clearInterval(timerRef.current);
  }, [loadQuote]);

  const finalizeResults = useCallback((elapsedSeconds) => {
    const currentCorrect = countCorrectChars(
      typedRef.current,
      quoteRef.current,
    );
    const correct = totalsRef.current.correct + currentCorrect;
    const incorrect =
      totalsRef.current.incorrect + typedRef.current.length - currentCorrect;
    const total = correct + incorrect;
    const wpm = calculateWPM(correct, elapsedSeconds);
    const raw = calculateRawWPM(total, elapsedSeconds);
    const accuracy = calculateSessionAccuracy({
      correctKeystrokes: totalsRef.current.correctKeystrokes,
      totalKeystrokes: totalsRef.current.keystrokes,
      correctChars: correct,
      totalChars: total,
    });
    const consistency = calculateConsistency(
      historyRef.current.map((point) => point.burst),
    );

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

      const currentCorrect = countCorrectChars(
        typedRef.current,
        quoteRef.current,
      );
      const correctTotal = totalsRef.current.correct + currentCorrect;
      const totalTypedChars =
        totalsRef.current.correct +
        totalsRef.current.incorrect +
        typedRef.current.length;
      const wpmAtSec = calculateWPM(correctTotal, nextSecond);
      const rawAtSec = calculateRawWPM(totalTypedChars, nextSecond);
      const burstAtSec = calculateBurstWPM(intervalStatsRef.current.typed);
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
        const correct = countCorrectChars(value, quote);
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
