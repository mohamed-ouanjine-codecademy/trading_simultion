import { useState, useMemo, useCallback } from 'react';
import './App.css';
import InputPanel from './components/InputPanel.jsx';
import StatsPanel from './components/StatsPanel.jsx';
import TabBar from './components/TabBar.jsx';
import MonthlySimulation from './components/MonthlySimulation.jsx';
import ScenarioTable from './components/ScenarioTable.jsx';
import MonteCarlo from './components/MonteCarlo.jsx';

const DEFAULT_CONFIG = {
  accountSize: 50000,
  totalDays: 17,
  pctDaysTraded: 50,
  maxTradesPerDay: 2,
  winRate: 50,
  riskReward: 2,
  riskPct: 1.5,
  letItRide: false,
};

export default function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [activeTab, setActiveTab] = useState(0);

  const updateConfig = useCallback((key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  }, []);

  const tabs = ['Monthly Simulation', 'Scenario Table', 'Monte Carlo'];

  return (
    <div className="app">
      <StatsPanel config={config} />
      <div className="app__body">
        <InputPanel config={config} onChange={updateConfig} />
        <main className="app__main">
          <TabBar tabs={tabs} active={activeTab} onChange={setActiveTab} />
          <div className="app__content">
            {activeTab === 0 && <MonthlySimulation config={config} />}
            {activeTab === 1 && <ScenarioTable config={config} />}
            {activeTab === 2 && <MonteCarlo config={config} />}
          </div>
        </main>
      </div>
    </div>
  );
}
