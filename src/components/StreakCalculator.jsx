import { useState, useMemo } from 'react';
import './StreakCalculator.css';

export default function StreakCalculator({ scenarioRows }) {
  const [selectedScenario, setSelectedScenario] = useState('Profit');
  const [consecutiveDays, setConsecutiveDays] = useState(3);

  // Group probabilities
  const profitPct = scenarioRows.filter(r => r.label === 'Profit').reduce((acc, r) => acc + r.probability, 0) / 100;
  const lossPct = scenarioRows.filter(r => r.label === 'Loss').reduce((acc, r) => acc + r.probability, 0) / 100;
  
  // Specific scenario probability
  const getProbabilityForScenario = (scenarioValue) => {
    if (scenarioValue === 'Profit') return profitPct;
    if (scenarioValue === 'Loss') return lossPct;
    if (scenarioValue === 'Breakeven') {
      return scenarioRows.filter(r => r.label === 'Breakeven').reduce((acc, r) => acc + r.probability, 0) / 100;
    }
    const specificRow = scenarioRows.find(r => r.scenario === scenarioValue);
    return specificRow ? specificRow.probability / 100 : 0;
  };

  const calculateStreakProbability = (baseProb, days) => {
    return Math.pow(baseProb, days) * 100;
  };

  // Custom calculator
  const customBaseProb = getProbabilityForScenario(selectedScenario);
  const customStreakProb = calculateStreakProbability(customBaseProb, consecutiveDays);

  return (
    <div className="streak-calculator animate-in">
      <div className="streak-calculator__header">CONSECUTIVE DAYS (STREAK) ANALYSIS</div>
      
      <div className="streak-calculator__grid">
        {/* Quick Reference Table */}
        <div className="streak-card streak-card--reference">
          <div className="streak-card__title">Quick Reference</div>
          <table className="streak-table">
            <thead>
              <tr>
                <th>Days</th>
                <th className="green">Profit Days</th>
                <th className="red">Losing Days</th>
              </tr>
            </thead>
            <tbody>
              {[2, 3, 4, 5].map(days => (
                <tr key={days}>
                  <td className="mono">{days} in a row</td>
                  <td className="mono green">{calculateStreakProbability(profitPct, days).toFixed(2)}%</td>
                  <td className="mono red">{calculateStreakProbability(lossPct, days).toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Custom Calculator */}
        <div className="streak-card streak-card--custom">
          <div className="streak-card__title">Custom Calculator</div>
          <div className="streak-form">
            <div className="streak-form__group">
              <label>Outcome</label>
              <select 
                className="streak-input" 
                value={selectedScenario} 
                onChange={e => setSelectedScenario(e.target.value)}
              >
                <optgroup label="Overall Labels">
                  <option value="Profit">Any Profit Day</option>
                  <option value="Loss">Any Losing Day</option>
                  <option value="Breakeven">Any Breakeven Day</option>
                </optgroup>
                <optgroup label="Specific Scenarios">
                  {scenarioRows.map((r, i) => (
                    <option key={i} value={r.scenario}>{r.scenario}</option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div className="streak-form__group">
              <label>Consecutive Days</label>
              <input 
                type="number" 
                className="streak-input" 
                min="2" 
                max="100" 
                value={consecutiveDays} 
                onChange={e => setConsecutiveDays(Math.max(2, parseInt(e.target.value) || 2))}
              />
            </div>
          </div>
          <div className="streak-result">
            <div className="streak-result__label">Probability of {consecutiveDays} x {selectedScenario}:</div>
            <div className="streak-result__value mono">{customStreakProb.toFixed(2)}%</div>
          </div>
        </div>
      </div>
    </div>
  );
}
