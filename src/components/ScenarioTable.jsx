import { useMemo } from 'react';
import { getScenarioTable } from '../engine/simulation.js';
import StreakCalculator from './StreakCalculator.jsx';
import './ScenarioTable.css';

export default function ScenarioTable({ config }) {
  const rows = useMemo(() => getScenarioTable(config), [config]);

  const profitPct = rows
    .filter(r => r.label === 'Profit')
    .reduce((sum, r) => sum + r.probability, 0);
  const lossPct = rows
    .filter(r => r.label === 'Loss')
    .reduce((sum, r) => sum + r.probability, 0);
  const breakEvenPct = rows
    .filter(r => r.label === 'Breakeven')
    .reduce((sum, r) => sum + r.probability, 0);

  return (
    <div className="scenario-tab" id="scenario-tab">
      <div className="scenario-tab__header">ALL POSSIBLE DAY OUTCOMES</div>

      <div className="table-responsive-wrapper">
        <table className="scenario-table">
          <thead>
            <tr>
              <th>Scenario</th>
              <th>Probability</th>
              <th>R Earned</th>
              <th>$ P&L</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={`scenario-row scenario-row--${row.label.toLowerCase()}`}>
                <td className="mono scenario-cell--scenario">
                  {row.scenario.split('').map((ch, ci) => (
                    <span
                      key={ci}
                      className={(ch === 'W' && !row.scenario.includes('in')) ? 'green' : (ch === 'L' && !row.scenario.includes('oss')) ? 'red' : ''}
                    >
                      {ch}
                    </span>
                  ))}
                </td>
                <td className="mono">{row.probability.toFixed(1)}%</td>
                <td
                  className="mono"
                  style={{
                    color:
                      row.rEarned > 0
                        ? 'var(--green)'
                        : row.rEarned < 0
                        ? 'var(--red)'
                        : 'var(--yellow)',
                  }}
                >
                  {row.rEarned >= 0 ? '+' : ''}{row.rEarned.toFixed(2)}R
                </td>
                <td
                  className="mono"
                  style={{
                    color:
                      row.dollarPnl > 0
                        ? 'var(--green)'
                        : row.dollarPnl < 0
                        ? 'var(--red)'
                        : 'var(--yellow)',
                  }}
                >
                  {row.dollarPnl >= 0 ? '+' : ''}${Math.abs(row.dollarPnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td>
                  <span
                    className={`result-badge result-badge--${row.label.toLowerCase()}`}
                  >
                    {row.label}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Probability Bar */}
      <div className="scenario-bar-section">
        <div className="scenario-bar-label">OUTCOME DISTRIBUTION</div>
        <div className="scenario-bar">
          {profitPct > 0 && (
            <div
              className="scenario-bar__seg scenario-bar__seg--profit"
              style={{ width: `${profitPct}%` }}
            >
              <span>{profitPct.toFixed(1)}%</span>
            </div>
          )}
          {breakEvenPct > 0 && (
            <div
              className="scenario-bar__seg scenario-bar__seg--breakeven"
              style={{ width: `${breakEvenPct}%` }}
            >
              <span>{breakEvenPct.toFixed(1)}%</span>
            </div>
          )}
          {lossPct > 0 && (
            <div
              className="scenario-bar__seg scenario-bar__seg--loss"
              style={{ width: `${lossPct}%` }}
            >
              <span>{lossPct.toFixed(1)}%</span>
            </div>
          )}
        </div>
        <div className="scenario-bar-legend">
          <span className="green">■ Profit</span>
          {breakEvenPct > 0 && <span className="yellow">■ Breakeven</span>}
          <span className="red">■ Loss</span>
        </div>
      </div>

      {/* Streak Calculator Appended Here */}
      <StreakCalculator scenarioRows={rows} />
    </div>
  );
}
