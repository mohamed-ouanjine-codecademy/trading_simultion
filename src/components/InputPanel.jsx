import './InputPanel.css';

export default function InputPanel({ config, onChange }) {
  return (
    <aside className="input-panel" id="input-panel">
      <div className="input-panel__header">PARAMETERS</div>

      {/* Account Size */}
      <div className="input-group">
        <label className="input-label" htmlFor="accountSize">Account Size ($)</label>
        <input
          id="accountSize"
          type="number"
          className="input-field mono"
          value={config.accountSize}
          min={1000}
          step={1000}
          onChange={e => onChange('accountSize', Number(e.target.value))}
        />
      </div>

      {/* Total Trading Days */}
      <div className="input-group">
        <label className="input-label" htmlFor="totalDays">
          Trading Days / Month
          <span className="input-value mono">{config.totalDays}</span>
        </label>
        <input
          id="totalDays"
          type="range"
          className="input-slider"
          min={1}
          max={30}
          value={config.totalDays}
          onChange={e => onChange('totalDays', Number(e.target.value))}
        />
      </div>

      {/* % Days Traded */}
      <div className="input-group">
        <label className="input-label" htmlFor="pctDaysTraded">
          % Days Actually Traded
          <span className="input-value mono">{config.pctDaysTraded}%</span>
        </label>
        <input
          id="pctDaysTraded"
          type="range"
          className="input-slider"
          min={0}
          max={100}
          step={5}
          value={config.pctDaysTraded}
          onChange={e => onChange('pctDaysTraded', Number(e.target.value))}
        />
      </div>

      {/* Max Trades Per Day */}
      <div className="input-group">
        <label className="input-label" htmlFor="maxTradesPerDay">
          Max Trades / Day
          <span className="input-value mono">{config.maxTradesPerDay}</span>
        </label>
        <input
          id="maxTradesPerDay"
          type="number"
          className="input-field mono"
          min={1}
          max={100}
          value={config.maxTradesPerDay}
          onChange={e => onChange('maxTradesPerDay', Number(e.target.value))}
        />
      </div>

      {/* Win Rate */}
      <div className="input-group">
        <label className="input-label" htmlFor="winRate">
          Win Rate
          <span className="input-value mono">{config.winRate}%</span>
        </label>
        <input
          id="winRate"
          type="range"
          className="input-slider"
          min={0}
          max={100}
          step={1}
          value={config.winRate}
          onChange={e => onChange('winRate', Number(e.target.value))}
        />
      </div>

      {/* Risk:Reward */}
      <div className="input-group">
        <label className="input-label" htmlFor="riskReward">
          Risk : Reward
          <span className="input-value mono">1 : {config.riskReward}</span>
        </label>
        <input
          id="riskReward"
          type="range"
          className="input-slider"
          min={0.5}
          max={5}
          step={0.25}
          value={config.riskReward}
          onChange={e => onChange('riskReward', Number(e.target.value))}
        />
      </div>

      {/* Risk Per Trade */}
      <div className="input-group">
        <label className="input-label" htmlFor="riskPct">
          Risk / Trade
          <span className="input-value mono">{config.riskPct}%</span>
        </label>
        <input
          id="riskPct"
          type="range"
          className="input-slider"
          min={0.5}
          max={5}
          step={0.25}
          value={config.riskPct}
          onChange={e => onChange('riskPct', Number(e.target.value))}
        />
      </div>

      {/* Let It Ride */}
      <div className="input-group">
        <label className="input-label" htmlFor="letItRide">Let It Ride</label>
        <div className="input-switch-row">
          <span className="input-switch-label muted" style={{ fontSize: 11 }}>
            {config.letItRide ? 'ON — profit is re-risked' : 'OFF — base risk only'}
          </span>
          <button
            id="letItRide"
            className={`input-switch ${config.letItRide ? 'input-switch--on' : ''}`}
            onClick={() => onChange('letItRide', !config.letItRide)}
            role="switch"
            aria-checked={config.letItRide}
          >
            <div className="input-switch__thumb" />
          </button>
        </div>
      </div>
    </aside>
  );
}
