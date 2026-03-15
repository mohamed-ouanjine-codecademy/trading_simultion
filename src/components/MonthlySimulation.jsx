import { useState, useCallback, useRef, useEffect } from 'react';
import { simulateMonth } from '../engine/simulation.js';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js';
import './MonthlySimulation.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

export default function MonthlySimulation({ config }) {
  const [result, setResult] = useState(() => simulateMonth(config));
  const configRef = useRef(config);
  configRef.current = config;

  const runSim = useCallback(() => {
    setResult(simulateMonth(configRef.current));
  }, []);

  // Re-run when config changes
  useEffect(() => {
    setResult(simulateMonth(config));
  }, [config]);

  const { days, equityCurve, summary } = result;

  // Equity curve chart data
  const chartData = {
    labels: equityCurve.map((_, i) => (i === 0 ? 'Start' : `D${i}`)),
    datasets: [
      {
        data: equityCurve,
        borderColor:
          equityCurve[equityCurve.length - 1] >= 0 ? '#00e676' : '#ff1744',
        backgroundColor:
          equityCurve[equityCurve.length - 1] >= 0
            ? 'rgba(0,230,118,0.08)'
            : 'rgba(255,23,68,0.08)',
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointBackgroundColor:
          equityCurve[equityCurve.length - 1] >= 0 ? '#00e676' : '#ff1744',
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#111118',
        borderColor: '#1c1c30',
        borderWidth: 1,
        titleFont: { family: "'IBM Plex Mono'" },
        bodyFont: { family: "'IBM Plex Mono'" },
        callbacks: {
          label: ctx => `${ctx.parsed.y >= 0 ? '+' : ''}${ctx.parsed.y.toFixed(2)}R`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: '#1c1c3033' },
        ticks: { color: '#6a6a8a', font: { family: "'IBM Plex Mono'", size: 10 } },
      },
      y: {
        grid: { color: '#1c1c3033' },
        ticks: {
          color: '#6a6a8a',
          font: { family: "'IBM Plex Mono'", size: 10 },
          callback: v => `${v >= 0 ? '+' : ''}${v}R`,
        },
      },
    },
  };

  const riskDollars = config.accountSize * (config.riskPct / 100);

  return (
    <div className="monthly-sim" id="monthly-sim">
      {/* Summary Bar */}
      <div className="monthly-sim__summary">
        <SummaryItem
          label="Total R"
          value={`${summary.totalR >= 0 ? '+' : ''}${summary.totalR.toFixed(2)}R`}
          color={summary.totalR >= 0 ? 'var(--green)' : 'var(--red)'}
        />
        <SummaryItem
          label="P&L"
          value={`${summary.totalDollarPnl >= 0 ? '+' : ''}$${Math.abs(summary.totalDollarPnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          color={summary.totalDollarPnl >= 0 ? 'var(--green)' : 'var(--red)'}
        />
        <SummaryItem
          label="Return"
          value={`${summary.returnPct >= 0 ? '+' : ''}${summary.returnPct.toFixed(2)}%`}
          color={summary.returnPct >= 0 ? 'var(--green)' : 'var(--red)'}
        />
        <SummaryItem label="Trades" value={summary.totalTrades} color="var(--text)" />
        <SummaryItem label="Green" value={summary.greenDays} color="var(--green)" />
        <SummaryItem label="Red" value={summary.redDays} color="var(--red)" />
        {summary.breakEvenDays > 0 && (
          <SummaryItem label="B/E" value={summary.breakEvenDays} color="var(--yellow)" />
        )}
        <button id="run-again" className="btn-run" onClick={runSim}>
          ↻ RUN AGAIN
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="monthly-sim__calendar">
        {days.map((d, i) => {
          let cellClass = 'cal-cell';
          if (!d.isTrading) cellClass += ' cal-cell--off';
          else if (d.rEarned > 0) cellClass += ' cal-cell--green';
          else if (d.rEarned < 0) cellClass += ' cal-cell--red';
          else cellClass += ' cal-cell--yellow';

          return (
            <div key={i} className={cellClass}>
              <span className="cal-cell__day">D{d.day}</span>
              <span className="cal-cell__scenario mono">{d.scenario}</span>
              {d.isTrading && (
                <span className="cal-cell__r mono">
                  {d.rEarned >= 0 ? '+' : ''}{d.rEarned.toFixed(1)}R
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Equity Curve */}
      <div className="monthly-sim__chart">
        <div className="monthly-sim__chart-label">EQUITY CURVE (R)</div>
        <div className="monthly-sim__chart-container">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
}

function SummaryItem({ label, value, color }) {
  return (
    <div className="summary-item">
      <span className="summary-item__label">{label}</span>
      <span className="summary-item__value mono" style={{ color }}>
        {value}
      </span>
    </div>
  );
}
