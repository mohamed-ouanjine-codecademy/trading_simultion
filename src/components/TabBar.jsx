import './TabBar.css';

export default function TabBar({ tabs, active, onChange }) {
  return (
    <nav className="tab-bar" id="tab-bar">
      {tabs.map((tab, i) => (
        <button
          key={tab}
          id={`tab-${i}`}
          className={`tab-bar__tab ${active === i ? 'tab-bar__tab--active' : ''}`}
          onClick={() => onChange(i)}
        >
          {tab}
        </button>
      ))}
    </nav>
  );
}
