import { useState, useCallback, useEffect, useMemo } from 'react';
import { runMonteCarlo } from '../engine/simulation.js';
import { Scatter } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import './MonteCarlo.css';

ChartJS.register(LinearScale, PointElement, Tooltip);

export default function MonteCarlo({ config }) {
  const [results, setResults] = useState(() => runMonteCarlo(config, 1000));

  useEffect(() => {
    setResults(runMonteCarlo(config, 1000));
  }, [config]);

  const rerun = useCallback(() => {
    setResults(runMonteCarlo(config, 1000));
  }, [config]);

  const stats = useMemo(() => {
    const returns = results.map(r => r.returnPct);
    const best = Math.max(...returns);
    const worst = Math.min(...returns);
    const avg = returns.reduce((a, b) => a + b, 0) / returns.length;
    const profitableCount = results.filter(r => r.profitable).length;
    const profitablePct = (profitableCount / results.length) * 100;
    return { best, worst, avg, profitableCount, profitablePct };
  }, [results]);

  // Split into green and red datasets
  const greenPts = results.filter(r => r.profitable).map(r => ({ x: r.index, y: r.returnPct }));
  const redPts = results.filter(r => !r.profitable).map(r => ({ x: r.index, y: r.returnPct }));

  const chartData = {
    datasets: [
      {
        label: 'Profitable',
        data: greenPts,
        backgroundColor: 'rgba(0, 230, 118, 0.6)',
        pointRadius: 3,
        pointHoverRadius: 5,
      },
      {
        label: 'Losing',
        data: redPts,
        backgroundColor: 'rgba(255, 23, 68, 0.6)',
        pointRadius: 3,
        pointHoverRadius: 5,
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
          title: ctx => `Month #${ctx[0].parsed.x + 1}`,
          label: ctx =>
            `Return: ${ctx.parsed.y >= 0 ? '+' : ''}${ctx.parsed.y.toFixed(2)}%`,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Simulation #',
          color: '#6a6a8a',
          font: { family: "'IBM Plex Mono'", size: 10 },
        },
        grid: { color: '#1c1c3033' },
        ticks: { color: '#6a6a8a', font: { family: "'IBM Plex Mono'", size: 9 }, maxTicksLimit: 10 },
      },
      y: {
        title: {
          display: true,
          text: 'Return %',
          color: '#6a6a8a',
          font: { family: "'IBM Plex Mono'", size: 10 },
        },
        grid: { color: '#1c1c3033' },
        ticks: {
          color: '#6a6a8a',
          font: { family: "'IBM Plex Mono'", size: 9 },
          callback: v => `${v >= 0 ? '+' : ''}${v}%`,
        },
      },
    },
  };

  return (
    <div className="monte-carlo" id="monte-carlo">
      {/* Stats */}
      <div className="mc-stats">
        <MCStatItem
          label="Best Month"
          value={`+${stats.best.toFixed(2)}%`}
          color="var(--green)"
        />
        <MCStatItem
          label="Worst Month"
          value={`${stats.worst.toFixed(2)}%`}
          color="var(--red)"
        />
        <MCStatItem
          label="Average"
          value={`${stats.avg >= 0 ? '+' : ''}${stats.avg.toFixed(2)}%`}
          color={stats.avg >= 0 ? 'var(--green)' : 'var(--red)'}
        />
        <MCStatItem
          label="% Profitable"
          value={`${stats.profitablePct.toFixed(1)}%`}
          color={stats.profitablePct >= 50 ? 'var(--green)' : 'var(--red)'}
        />
        <MCStatItem
          label="Profitable"
          value={`${stats.profitableCount} / ${results.length}`}
          color="var(--text)"
        />
        <button id="mc-rerun" className="btn-run" onClick={rerun}>
          ↻ RE-RUN
        </button>
      </div>

      {/* Dot Chart */}
      <div className="mc-chart">
        <div className="mc-chart__label">1,000-MONTH MONTE CARLO SIMULATION</div>
        <div className="mc-chart__container">
          <Scatter data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Distribution summary */}
      <div className="mc-dist">
        <div className="mc-dist__bar">
          <div
            className="mc-dist__seg mc-dist__seg--green"
            style={{ width: `${stats.profitablePct}%` }}
          >
            {stats.profitablePct.toFixed(1)}% profitable
          </div>
          <div
            className="mc-dist__seg mc-dist__seg--red"
            style={{ width: `${100 - stats.profitablePct}%` }}
          >
            {(100 - stats.profitablePct).toFixed(1)}% losing
          </div>
        </div>
      </div>
    </div>
  );
}

function MCStatItem({ label, value, color }) {
  return (
    <div className="mc-stat-item">
      <span className="mc-stat-item__label">{label}</span>
      <span className="mc-stat-item__value mono" style={{ color }}>
        {value}
      </span>
    </div>
  );
}
