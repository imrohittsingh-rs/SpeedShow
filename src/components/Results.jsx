import { useEffect, useRef, useState } from "react";
import {
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { PikaIcon } from "@pikaicons/react";
import {
  ChevronRightIcon,
  CopyCopiedIcon,
  CopyIcon,
  DownloadDownIcon,
  RefreshIcon,
} from "@pikaicons/core-free";

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
);

function formatSessionDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");
}

function ActionButton({ label, onClick, icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group relative flex cursor-pointer items-center justify-center rounded-lg p-2.5 text-muted transition hover:text-text"
    >
      <PikaIcon icon={icon} size={18} aria-hidden="true" />
      <div className="pointer-events-none absolute top-full z-30 mt-2 flex origin-top scale-90 flex-col items-center opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
        <div className="relative z-20 -mb-0.75 h-1.5 w-1.5 rotate-45 border-l border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
        <span className="relative z-10 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-2 py-1 font-sans text-sm font-medium leading-none text-zinc-950 shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50">
          {label}
        </span>
      </div>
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
  const canvasRef = useRef(null);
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
    history: [],
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const styles = getComputedStyle(document.documentElement);
    const accentColor =
      styles.getPropertyValue("--color-accent").trim() || "#e2b714";
    const accentMutedColor =
      styles.getPropertyValue("--color-accent-muted").trim() || "#c59a00";
    const mutedColor =
      styles.getPropertyValue("--color-muted").trim() || "#777a7c";
    const textColor =
      styles.getPropertyValue("--color-text").trim() || "#d1d0c5";
    const errorColor =
      styles.getPropertyValue("--color-error-text").trim() || "#ed6673";
    const fontMono =
      styles.getPropertyValue("--font-mono").trim() || "Roboto Mono, monospace";

    const history = displayedResults.history;
    const labels = history.map((point) => String(point.second));

    chartRef.current?.destroy();
    chartRef.current = new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "errors",
            data: history.map((point) => point.errors),
            yAxisID: "y1",
            showLine: false,
            borderColor: errorColor,
            backgroundColor: errorColor,
            pointStyle: "crossRot",
            pointBorderWidth: 2,
            pointRadius: (ctx) => (ctx.raw > 0 ? 4 : 0),
            pointHoverRadius: (ctx) => (ctx.raw > 0 ? 5 : 0),
          },
          {
            label: "wpm",
            data: history.map((point) => point.wpm),
            yAxisID: "y",
            borderColor: accentColor,
            backgroundColor: accentColor,
            borderWidth: 2.5,
            tension: 0.35,
            pointRadius: 2.5,
            pointHoverRadius: 4,
          },
          {
            label: "raw",
            data: history.map((point) => point.raw),
            yAxisID: "y",
            borderColor: accentMutedColor,
            backgroundColor: accentMutedColor,
            borderDash: [5, 5],
            borderWidth: 1.8,
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 3,
          },
          {
            label: "burst",
            data: history.map((point) => point.burst),
            yAxisID: "y",
            borderColor: mutedColor,
            backgroundColor: "rgba(119, 122, 124, 0.08)",
            fill: true,
            borderWidth: 2,
            tension: 0.35,
            pointRadius: 2,
            pointHoverRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false,
        },
        plugins: {
          legend: {
            display: true,
            position: "bottom",
            align: "end",
            labels: {
              color: mutedColor,
              usePointStyle: true,
              boxWidth: 8,
              boxHeight: 8,
              padding: 14,
              font: { family: fontMono, size: 11 },
            },
          },
          tooltip: {
            backgroundColor: "#141517",
            titleColor: textColor,
            bodyColor: textColor,
            borderColor: "rgba(255, 255, 255, 0.08)",
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
            boxWidth: 10,
            boxHeight: 10,
            boxPadding: 6,
            titleFont: { family: fontMono, size: 12, weight: "600" },
            bodyFont: { family: fontMono, size: 12 },
          },
        },
        scales: {
          x: {
            grid: { color: "rgba(119, 122, 124, 0.12)" },
            border: { display: false },
            ticks: {
              color: mutedColor,
              maxTicksLimit: 12,
              font: { family: fontMono, size: 11 },
            },
          },
          y: {
            position: "left",
            beginAtZero: true,
            border: { display: false },
            grid: { color: "rgba(119, 122, 124, 0.12)" },
            title: {
              display: true,
              text: "Words per Minute",
              color: mutedColor,
              font: { family: fontMono, size: 11 },
            },
            ticks: {
              color: mutedColor,
              font: { family: fontMono, size: 11 },
            },
          },
          y1: {
            position: "right",
            beginAtZero: true,
            suggestedMax: 2,
            border: { display: false },
            grid: { drawOnChartArea: false },
            title: {
              display: true,
              text: "Errors",
              color: mutedColor,
              font: { family: fontMono, size: 11 },
            },
            ticks: {
              color: mutedColor,
              stepSize: 1,
              precision: 0,
              font: { family: fontMono, size: 11 },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [displayedResults.history]);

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
      className="flex w-full max-w-5xl flex-1 flex-col justify-center py-6"
      aria-labelledby="results-title"
    >
      <h2 id="results-title" className="sr-only">
        Test Results
      </h2>

      <section className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10">
        <div className="flex flex-row gap-10 md:w-36 md:shrink-0 md:flex-col md:gap-4">
          <div>
            <p className="text-xl text-muted sm:text-2xl">wpm</p>
            <p className="text-5xl font-medium tabular-nums text-accent sm:text-6xl">
              {displayedResults.wpm}
            </p>
          </div>
          <div>
            <p className="text-xl text-muted sm:text-2xl">acc</p>
            <p className="text-5xl font-medium tabular-nums text-accent sm:text-6xl">
              {displayedResults.accuracy}%
            </p>
          </div>
        </div>

        <div className="h-56 min-w-0 flex-1 sm:h-64">
          <canvas ref={canvasRef} aria-label="WPM and errors over time" />
        </div>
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

        <div>
          <p className="text-sm text-muted">raw</p>
          <p className="mt-1 text-3xl font-medium tabular-nums text-accent">
            {displayedResults.raw}
          </p>
        </div>

        <div className="group relative w-fit">
          <p className="text-sm text-muted">characters</p>
          <p className="mt-1 text-3xl font-medium tabular-nums text-accent">
            {displayedResults.correct}/{displayedResults.incorrect}
          </p>
          <div className="pointer-events-none absolute top-full z-30 mt-2 flex origin-top scale-90 flex-col items-center opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
            <div className="relative z-20 -mb-0.75 h-1.5 w-1.5 rotate-45 border-l border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
            <span className="relative z-10 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-2 py-1 font-sans text-sm font-medium leading-none text-zinc-950 shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50">
              correct / incorrect
            </span>
          </div>
        </div>

        <div>
          <p className="text-sm text-muted">consistency</p>
          <p className="mt-1 text-3xl font-medium tabular-nums text-accent">
            {displayedResults.consistency}%
          </p>
        </div>

        <div>
          <p className="text-sm text-muted">time</p>
          <p className="mt-1 text-3xl font-medium tabular-nums text-accent">
            {displayedResults.seconds}s
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {formatSessionDuration(displayedResults.seconds)} session
          </p>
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
