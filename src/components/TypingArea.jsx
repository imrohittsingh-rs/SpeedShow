import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion } from "motion/react";
import { PikaIcon } from "@pikaicons/react";
import { GlobeIcon, RefreshIcon } from "@pikaicons/core-free";

export default function TypingArea({
  quote,
  typed,
  inputRef,
  finished,
  running,
  onChange,
  onTypeValue,
  onReset,
}) {
  const containerRef = useRef(null);
  const charRefs = useRef([]);
  const [isFocused, setIsFocused] = useState(true);
  const [caret, setCaret] = useState({ x: 0, y: 0, height: 0, ready: false });

  const tokens = useMemo(() => {
    const result = [];
    let currentWord = [];
    [...quote].forEach((char, index) => {
      if (char === " ") {
        if (currentWord.length > 0) {
          result.push({
            type: "word",
            key: `w-${currentWord[0].index}`,
            chars: currentWord,
          });
          currentWord = [];
        }
        result.push({ type: "space", key: `s-${index}`, char, index });
      } else {
        currentWord.push({ char, index });
      }
    });
    if (currentWord.length > 0) {
      result.push({
        type: "word",
        key: `w-${currentWord[0].index}`,
        chars: currentWord,
      });
    }
    return result;
  }, [quote]);

  const measureCaret = useCallback(() => {
    const container = containerRef.current;
    if (!container || !quote.length) {
      setCaret((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }

    const activeIndex = Math.min(typed.length, quote.length - 1);
    const activeEl = charRefs.current[activeIndex];
    if (!activeEl) return;

    const containerRect = container.getBoundingClientRect();
    const charRect = activeEl.getBoundingClientRect();
    const x =
      typed.length >= quote.length
        ? charRect.right - containerRect.left
        : charRect.left - containerRect.left;
    const y = charRect.top - containerRect.top;
    const height = charRect.height;

    setCaret((prev) =>
      prev.ready && prev.x === x && prev.y === y && prev.height === height
        ? prev
        : { x, y, height, ready: true },
    );
  }, [quote.length, typed.length]);

  useLayoutEffect(() => {
    measureCaret();
  }, [measureCaret, quote]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const observer = new ResizeObserver(() => measureCaret());
    observer.observe(container);
    document.fonts?.ready?.then(() => measureCaret());

    return () => observer.disconnect();
  }, [measureCaret]);

  useEffect(() => {
    if (finished || !quote) return undefined;

    function handleWindowKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.activeElement === inputRef.current) return;

      const activeTag = document.activeElement?.tagName;
      if (
        ["BUTTON", "A", "INPUT", "TEXTAREA", "SELECT"].includes(activeTag ?? "")
      ) {
        return;
      }

      if (event.key === "Backspace") {
        event.preventDefault();
        inputRef.current?.focus({ preventScroll: true });
        onTypeValue(typed.slice(0, -1));
      } else if (event.key.length === 1) {
        event.preventDefault();
        inputRef.current?.focus({ preventScroll: true });
        onTypeValue(typed + event.key);
      }
    }

    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [finished, inputRef, onTypeValue, quote, typed]);

  function getCharClass(char, index) {
    if (index >= typed.length) return "text-muted";
    if (typed[index] === char) return "text-text";
    return char === " "
      ? "rounded-xs bg-error/30 text-error-text"
      : "rounded-xs bg-error/15 text-error-text";
  }

  return (
    <main className="flex w-full max-w-5xl flex-1 flex-col items-center justify-center py-6">
      <section
        className="w-full cursor-text select-none"
        aria-label="Typing passage"
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
      >
        <input
          ref={inputRef}
          id="typing-input"
          type="text"
          className="sr-only"
          aria-label="Type the passage shown above"
          value={typed}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={(event) => {
            if (
              [
                "ArrowLeft",
                "ArrowRight",
                "ArrowUp",
                "ArrowDown",
                "Home",
                "End",
              ].includes(event.key)
            ) {
              event.preventDefault();
            }
          }}
          disabled={finished || !quote}
          autoFocus
          spellCheck="false"
          autoCapitalize="off"
          autoComplete="off"
        />

        <div className="mb-4 flex items-center justify-center gap-2 text-xs text-muted sm:text-sm">
          <PikaIcon icon={GlobeIcon} size={15} aria-hidden="true" />
          <span>english</span>
        </div>

        <p
          ref={containerRef}
          className="relative whitespace-pre-wrap text-left text-xl leading-[1.7] tracking-wide sm:text-2xl"
          aria-live="polite"
        >
          {quote ? (
            <>
              {caret.ready && !finished && (
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-px top-0 w-[2.5px]"
                  initial={false}
                  animate={{
                    x: caret.x,
                    y: caret.y,
                    height: caret.height,
                    opacity: isFocused ? 1 : 0.35,
                  }}
                  transition={{
                    x: {
                      type: "spring",
                      stiffness: 520,
                      damping: 38,
                      mass: 0.35,
                    },
                    y: {
                      type: "spring",
                      stiffness: 520,
                      damping: 38,
                      mass: 0.35,
                    },
                    opacity: { duration: 0.15 },
                  }}
                >
                  <span
                    className={`block h-full w-full rounded-full bg-accent ${!running && isFocused ? "animate-pulse" : ""}`}
                  />
                </motion.span>
              )}
              {tokens.map((token) =>
                token.type === "space" ? (
                  <span
                    key={token.key}
                    ref={(el) => {
                      charRefs.current[token.index] = el;
                    }}
                    className={getCharClass(token.char, token.index)}
                  >
                    {token.char}
                  </span>
                ) : (
                  <span key={token.key} className="inline-block">
                    {token.chars.map(({ char, index }) => (
                      <span
                        key={`${index}-${char}`}
                        ref={(el) => {
                          charRefs.current[index] = el;
                        }}
                        className={getCharClass(char, index)}
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                ),
              )}
            </>
          ) : (
            <span className="text-sm text-muted">Loading passage...</span>
          )}
        </p>

        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onReset();
            }}
            aria-label="Restart test"
            className="group relative flex cursor-pointer items-center justify-center rounded-lg p-2 text-muted transition hover:text-text"
          >
            <PikaIcon icon={RefreshIcon} size={18} aria-hidden="true" />
            {/* Custom Tooltip */}
            <div className="absolute top-full mt-2 flex flex-col items-center pointer-events-none opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 origin-top z-30">
              <div className="relative z-20 w-1.5 h-1.5 -mb-0.75 rotate-45 bg-white dark:bg-zinc-900 border-l border-t border-zinc-200 dark:border-zinc-800" />
              <span className="relative z-10 px-2 py-1 text-sm font-medium leading-none text-zinc-950 dark:text-zinc-50 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md rounded-md whitespace-nowrap font-sans">
                Restart test
              </span>
            </div>
          </button>
        </div>
      </section>
    </main>
  );
}
