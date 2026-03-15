import { useMemo } from 'react';
import { computeMonthlyStats, computeEV } from '../engine/simulation.js';
import './StatsPanel.css';

export default function StatsPanel({ config }) {
  const stats = useMemo(() => computeMonthlyStats(config), [config]);

  const items = [
    {
      label: 'EV / Trade',
      value: `${stats.evPerTrade >= 0 ? '+' : ''}${stats.evPerTrade.toFixed(2)}R`,
      color: stats.evPerTrade >= 0 ? 'var(--green)' : 'var(--red)',
    },
    {
      label: 'Expected R / Month',
      value: `${stats.expectedRPerMonth >= 0 ? '+' : ''}${stats.expectedRPerMonth.toFixed(2)}R`,
      color: stats.expectedRPerMonth >= 0 ? 'var(--green)' : 'var(--red)',
    },
    {
      label: 'Expected Return / Month',
      value: `${stats.expectedPctReturn >= 0 ? '+' : ''}${stats.expectedPctReturn.toFixed(2)}%`,
      color: stats.expectedPctReturn >= 0 ? 'var(--green)' : 'var(--red)',
    },
    {
      label: 'Projected Annual Return',
      value: `${stats.projectedAnnual >= 0 ? '+' : ''}${stats.projectedAnnual.toFixed(1)}%`,
      color: stats.projectedAnnual >= 0 ? 'var(--green)' : 'var(--red)',
    },
  ];

  return (
    <header className="stats-panel" id="stats-panel">
      <div className="stats-panel__label">ES FUTURES SIMULATOR</div>
      <div className="stats-panel__items">
        {items.map((item, i) => (
          <div key={i} className="stats-panel__item">
            <span className="stats-panel__item-label">{item.label}</span>
            <span
              className="stats-panel__item-value mono"
              style={{ color: item.color }}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </header>
  );
}
