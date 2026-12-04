import { useEffect, useRef } from "react";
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

export default function ResultsChart({ history, chartRef }) {
  const canvasRef = useRef(null);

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

    const labels = history.map((point) => String(point.second));

    const instance = new Chart(canvas, {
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

    if (chartRef) chartRef.current = instance;

    return () => {
      instance.destroy();
      if (chartRef) chartRef.current = null;
    };
  }, [chartRef, history]);

  return (
    <div className="h-56 min-w-0 flex-1 sm:h-64">
      <canvas ref={canvasRef} aria-label="WPM and errors over time" />
    </div>
  );
}
