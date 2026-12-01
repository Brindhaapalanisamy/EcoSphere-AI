
import { Leaf, Zap, Droplets, Fuel, BrainCircuit } from "lucide-react";

export default function Dashboard({ records }) {
  const electricity = records.reduce((sum, r) => sum + r.electricity, 0);
  const water = records.reduce((sum, r) => sum + r.water, 0);
  const fuel = records.reduce((sum, r) => sum + r.fuel, 0);

  return (
    <div>
      <p className="eyebrow">SUSTAINABILITY OVERVIEW</p>
      <h1>Dashboard</h1>
      <p className="subtitle">Monitor your organization's environmental performance.</p>

      <div className="welcome-banner">
        <div>
          <p className="banner-label">YOUR SUSTAINABILITY JOURNEY</p>
          <h2>Building a greener tomorrow.</h2>
          <p>Track resources and make smarter sustainability decisions.</p>
        </div>
        <Leaf size={55} />
      </div>

      <div className="section-title">
        <div>
          <h2>Resource consumption</h2>
          <p>Totals from the resource records entered in this session</p>
        </div>
      </div>

      <div className="stats-grid">
        <Stat title="Electricity" value={electricity} unit="kWh" icon={Zap} />
        <Stat title="Water" value={water} unit="Litres" icon={Droplets} />
        <Stat title="Fuel" value={fuel} unit="Litres" icon={Fuel} />
        <Stat title="Resource records" value={records.length} unit="entries" icon={BrainCircuit} />
      </div>

      <div className="panel" style={{ marginTop: 22 }}>
        <h3>Recent resource records</h3>
        {records.length === 0 ? (
          <p className="subtitle">No records yet. Open Resources to add your first entry.</p>
        ) : (
          records.slice(-5).reverse().map((r) => (
            <p key={r.id}>
              <strong>{r.month}</strong> — Electricity: {r.electricity} kWh,
              Water: {r.water} L, Fuel: {r.fuel} L
            </p>
          ))
        )}
      </div>
    </div>
  );
}

function Stat({ title, value, unit, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon green"><Icon size={20} /></div>
      </div>
      <div className="stat-value">{Number(value).toLocaleString()} <span>{unit}</span></div>
    </div>
  );
}
