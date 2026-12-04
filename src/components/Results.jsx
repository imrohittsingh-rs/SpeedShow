import { useRef, useState } from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ChevronRightIcon,
  CopyCopiedIcon,
  CopyIcon,
  DownloadDownIcon,
  RefreshIcon,
} from "@pikaicons/core-free";
import ResultsChart from "./chart.jsx";
import TooltipBadge from "./TooltipBadge.jsx";

function ActionButton({ label, onClick, icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group relative flex cursor-pointer items-center justify-center rounded-lg p-2.5 text-muted transition hover:text-text"
    >
      <PikaIcon icon={icon} size={18} aria-hidden="true" />
      <TooltipBadge label={label} />
    </button>
  );
}

export default function Results({
  results,
  duration,
  difficulty,
  onNextTest,
  onRepeatTest,
  timeExpired,
}) {
  const chartRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const displayedResults = results ?? {
    wpm: 0,
    raw: 0,
    accuracy: 0,
    correct: 0,
    incorrect: 0,
    consistency: 0,
    seconds: duration,
    afkSeconds: 0,
    history: [],
  };

  async function handleCopySummary() {
    const summary = `SpeedShow: ${displayedResults.wpm} wpm | ${displayedResults.accuracy}% acc | ${displayedResults.raw} raw | ${displayedResults.consistency}% consistency (${displayedResults.seconds}s ${difficulty})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleDownloadChart() {
    const dataUrl = chartRef.current?.toBase64Image();
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `speedshow-${displayedResults.wpm}wpm.png`;
    link.click();
  }

  return (
    <main
      className="flex w-full max-w-7xl flex-1 flex-col justify-center py-6"
      aria-labelledby="results-title"
    >
      <h2 id="results-title" className="sr-only">
        Test Results
      </h2>

      <section className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10">
        <div className="flex flex-row gap-10 md:w-36 md:shrink-0 md:flex-col md:gap-4">
          <div className="group relative w-fit">
            <p className="text-xl text-muted sm:text-2xl">wpm</p>
            <p className="text-5xl font-medium tabular-nums text-accent sm:text-6xl">
              {displayedResults.wpm}
            </p>
            <TooltipBadge label="Net words per minute" />
          </div>
          <div className="group relative w-fit">
            <p className="text-xl text-muted sm:text-2xl">acc</p>
            <p className="text-5xl font-medium tabular-nums text-accent sm:text-6xl">
              {displayedResults.accuracy}%
            </p>
            <TooltipBadge label="Keystroke accuracy" />
          </div>
        </div>

        <ResultsChart history={displayedResults.history} chartRef={chartRef} />
      </section>

      <section
        aria-label="Detailed test statistics"
        className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5"
      >
        <div>
          <p className="text-sm text-muted">test type</p>
          <p className="mt-1 text-base font-medium leading-snug text-accent">
            time {duration}
          </p>
          <p className="text-base font-medium leading-snug text-accent">
            english · {difficulty}
          </p>
        </div>

        <div className="group relative w-fit">
          <p className="text-sm text-muted">raw</p>
          <p className="mt-1 text-3xl font-medium tabular-nums text-accent">
            {displayedResults.raw}
          </p>
          <TooltipBadge label="Raw words per minute" />
        </div>

        <div className="group relative w-fit">
          <p className="text-sm text-muted">characters</p>
          <p className="mt-1 text-3xl font-medium tabular-nums text-accent">
            {displayedResults.correct}/{displayedResults.incorrect}
          </p>
          <TooltipBadge label="correct / incorrect" />
        </div>

        <div className="group relative w-fit">
          <p className="text-sm text-muted">consistency</p>
          <p className="mt-1 text-3xl font-medium tabular-nums text-accent">
            {displayedResults.consistency}%
          </p>
          <TooltipBadge label="Speed consistency" />
        </div>

        <div className="group relative w-fit">
          <p className="text-sm text-muted">time</p>
          <p className="mt-1 text-3xl font-medium tabular-nums text-accent">
            {displayedResults.seconds}s
          </p>
          <TooltipBadge
            label={`${displayedResults.seconds}s (${displayedResults.afkSeconds}s afk)`}
          />
        </div>
      </section>

      <div className="mt-10 flex items-center justify-center gap-8">
        <ActionButton
          label="Next test"
          onClick={onNextTest}
          icon={ChevronRightIcon}
        />
        <ActionButton
          label="Repeat test"
          onClick={onRepeatTest}
          icon={RefreshIcon}
        />
        <ActionButton
          label={copied ? "Copied!" : "Copy result"}
          onClick={handleCopySummary}
          icon={copied ? CopyCopiedIcon : CopyIcon}
        />
        <ActionButton
          label="Download chart"
          onClick={handleDownloadChart}
          icon={DownloadDownIcon}
        />
      </div>

      {timeExpired && (
        <span className="sr-only" role="status">
          Time is up. Your results are ready.
        </span>
      )}
    </main>
  );
}
