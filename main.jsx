import React, { useState } from "react";
import { createRoot } from "react-dom/client";

// Fictional May data. The daily charts cover the last fortnight only.

const DAILY_COST = [12, 18, 14, 22, 31, 27, 19, 24, 38, 41, 35, 29, 44, 52];
const DAILY_TOKENS = [420, 610, 490, 780, 1100, 960, 670, 850, 1340, 1490, 1230, 1010, 1580, 1870];

// Token counts are in thousands.
const TEAM_USAGE = [
  { team: "Engineering", cost: 1240, tokens: 44200, calls: 8820, model: "Claude 3.5 Sonnet", quality: 94 },
  { team: "Support",     cost: 890,  tokens: 31800, calls: 12400, model: "GPT-4o",           quality: 88 },
  { team: "Growth",      cost: 670,  tokens: 23900, calls: 4200,  model: "GPT-4o",           quality: 91 },
  { team: "Data",        cost: 1580, tokens: 56400, calls: 6100,  model: "Gemini 1.5 Pro",   quality: 79 },
  { team: "Marketing",   cost: 310,  tokens: 11100, calls: 2300,  model: "Claude 3.5 Sonnet",quality: 96 },
];

const ALERTS = [
  { id: 1, type: "cost",    severity: "high",   msg: "Data team exceeded $1,500 monthly budget", time: "2h ago" },
  { id: 2, type: "quality", severity: "medium", msg: "Gemini 1.5 Pro quality score dropped to 79%", time: "4h ago" },
  { id: 3, type: "spike",   severity: "high",   msg: "Token usage spike: +340% vs 7-day avg in Engineering", time: "6h ago" },
  { id: 4, type: "cost",    severity: "low",    msg: "Support team on track to save $120 this month", time: "1d ago" },
];

const sum = key => TEAM_USAGE.reduce((total, row) => total + row[key], 0);
const spend = sum("cost");
const MODEL_BREAKDOWN = [
  { model: "GPT-4o", cost: 1430, quality: 91, latency: "1.2s", calls: 15800, color: "#00d4aa" },
  { model: "Claude 3.5 Sonnet", cost: 1550, quality: 95, latency: "0.9s", calls: 11120, color: "#f5a623" },
  { model: "Gemini 1.5 Pro", cost: 1580, quality: 79, latency: "1.8s", calls: 6100, color: "#e05fff" },
  { model: "Llama 3.1 70B", cost: 130, quality: 84, latency: "0.6s", calls: 900, color: "#4a9eff" },
].map(row => ({ ...row, pct: (100 * row.cost / spend).toFixed(1) }));

function Topbar({ active, setActive }) {
  const tabs = ["Overview", "Teams", "Models", "Alerts"];
  return (
    <header style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: "#0a0a0f", borderBottom: "1px solid #1e1e2e",
      display: "flex", alignItems: "center", padding: "0 32px", height: 56,
      gap: 32,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: 16 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 7,
          background: "linear-gradient(135deg, #00d4aa, #0099ff)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, fontWeight: 800, color: "#0a0a0f",
          fontFamily: "Arial, sans-serif",
        }}>L</div>
        <span style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 15, color: "#f0f0f8", letterSpacing: "-0.2px" }}>LensAI</span>
      </div>

       <div style={{ display: "flex", gap: 24, height: "100%" }}>
      {tabs.map(t => (
        <button key={t} onClick={() => setActive(t)} style={{
          background: "none", border: "none", cursor: "pointer",
          fontFamily: "Arial, sans-serif", fontSize: 13, fontWeight: 500,
          color: active === t ? "#00d4aa" : "#a6a6bc",
          borderBottom: active === t ? "2px solid #00d4aa" : "2px solid transparent",
          padding: "0 0 2px", height: "100%",
          transition: "color 0.15s",
        }}>{t}</button>
      ))}

      </div>
      <span className="sample">Prototype · Sample data</span>

    </header>
  );
}

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div style={{
      background: "#0f0f1a", border: "1px solid #1e1e2e", borderRadius: 12,
      padding: "20px 22px", position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, ${color}, transparent)`,
      }} />
      <div style={{ fontSize: 12, fontFamily: "Arial, sans-serif", color: "#a6a6bc", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10 }}>{label}</div>
      <div style={{ fontSize: 30, fontFamily: "Arial, sans-serif", fontWeight: 800, color: "#f0f0f8", marginBottom: 6, letterSpacing: "-1px" }}>{value}</div>
      <div style={{ fontSize: 12, fontFamily: "Arial, sans-serif", color, fontWeight: 500 }}>{sub}</div>
    </div>
  );
}

function SparkLine({ data, color }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const W = 280, H = 60;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((v - min) / (max - min || 1)) * H;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height={H} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`grad-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${H} ${pts} ${W},${H}`}
        fill={`url(#grad-${color.replace("#","")})`}
      />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
      {data.map((v, i) => i === data.length - 1 && (
        <circle key={i} cx={(i / (data.length - 1)) * W} cy={H - ((v - min) / (max - min || 1)) * H} r="3" fill={color} />
      ))}
    </svg>
  );
}

function Overview() {
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "Arial, sans-serif", fontSize: 24, fontWeight: 800, color: "#f0f0f8", letterSpacing: "-0.5px", marginBottom: 4 }}>Overview</h1>
        <p style={{ fontFamily: "Arial, sans-serif", fontSize: 13, color: "#a6a6bc" }}>API usage · 1 to 30 May 2026</p>
      </div>

      <div className="cards" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        <StatCard label="API spend" value={`$${spend.toLocaleString("en-US")}`} sub="USD · May to date" color="#00d4aa" />
        <StatCard label="Total tokens" value={`${sum("tokens") / 1000}M`} sub="Input and output" color="#f5a623" />
        <StatCard label="API Calls" value={sum("calls").toLocaleString("en-US")} sub="across 5 teams" color="#4a9eff" />
        <StatCard label="Cost per call" color="#e05fff" value={`$${(spend / sum("calls")).toFixed(2)}`} sub="Average across models" />
      </div>

      <div className="pair" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "#0f0f1a", border: "1px solid #1e1e2e", borderRadius: 12, padding: "20px 22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: "Arial, sans-serif", fontSize: 13, fontWeight: 700, color: "#f0f0f8", marginBottom: 2 }}>Daily Cost ($)</div>
              <div style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#a6a6bc" }}>Latest · 30 May</div>
            </div>
            <div style={{ fontFamily: "Arial, sans-serif", fontSize: 20, fontWeight: 800, color: "#00d4aa" }}>$52</div>
          </div>
          <SparkLine data={DAILY_COST} color="#00d4aa" />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#9494af" }}>17 May</span>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#9494af" }}>30 May</span>
          </div>
        </div>

        <div style={{ background: "#0f0f1a", border: "1px solid #1e1e2e", borderRadius: 12, padding: "20px 22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: "Arial, sans-serif", fontSize: 13, fontWeight: 700, color: "#f0f0f8", marginBottom: 2 }}>Daily tokens</div>
              <div style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#a6a6bc" }}>Latest · 30 May</div>
            </div>
            <div style={{ fontFamily: "Arial, sans-serif", fontSize: 20, fontWeight: 800, color: "#f5a623" }}>1.87M</div>
          </div>
          <SparkLine data={DAILY_TOKENS} color="#f5a623" />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#9494af" }}>17 May</span>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#9494af" }}>30 May</span>
          </div>
        </div>
      </div>

      <div style={{ background: "#0f0f1a", border: "1px solid #1e1e2e", borderRadius: 12, padding: "20px 22px" }}>
        <div style={{ fontFamily: "Arial, sans-serif", fontSize: 13, fontWeight: 700, color: "#f0f0f8", marginBottom: 18 }}>Spend by Model</div>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            {MODEL_BREAKDOWN.map(m => (
              <div key={m.model} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#a0a0c0" }}>{m.model}</span>
                  <span style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: m.color, fontWeight: 600 }}>{m.pct}% · ${m.cost.toLocaleString("en-US")}</span>
                </div>
                <div style={{ height: 4, background: "#1e1e2e", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${m.pct}%`, height: "100%", background: m.color, borderRadius: 4, transition: "width 0.5s ease" }} />
                </div>
              </div>
            ))}
          </div>

</div>
      </div>
    </div>
  );
}

function Teams() {
  const [sort, setSort] = useState("cost");
  const sorted = [...TEAM_USAGE].sort((a, b) => b[sort] - a[sort]);

  return (
    <div>
      <div style={{ marginBottom: 28, flexWrap: "wrap", gap: 16, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 style={{ fontFamily: "Arial, sans-serif", fontSize: 24, fontWeight: 800, color: "#f0f0f8", letterSpacing: "-0.5px", marginBottom: 4 }}>Teams</h1>
          <p style={{ fontFamily: "Arial, sans-serif", fontSize: 13, color: "#a6a6bc" }}>1 to 30 May · Quality scores are illustrative</p>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["cost","tokens","calls","quality"].map(s => (
            <button key={s} onClick={() => setSort(s)} style={{
              padding: "6px 12px", borderRadius: 7, border: "1px solid",
              borderColor: sort === s ? "#00d4aa" : "#1e1e2e",
              background: sort === s ? "#001a16" : "transparent",
              color: sort === s ? "#00d4aa" : "#a6a6bc",
              fontFamily: "Arial, sans-serif", fontSize: 12, cursor: "pointer",
              textTransform: "capitalize", fontWeight: 500,
            }}>{s}</button>
          ))}
        </div>
      </div>

      <div style={{ background: "#0f0f1a", border: "1px solid #1e1e2e", borderRadius: 12, overflow: "auto" }}>
        <div style={{ display: "grid", minWidth: 720, gridTemplateColumns: "1.2fr 1fr 1fr 1fr 1.2fr 1fr", padding: "12px 22px", borderBottom: "1px solid #1e1e2e" }}>
          {["Team","Spend","Tokens","API Calls","Top Model","Quality"].map(h => (
            <span key={h} style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#acacc5", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>{h}</span>
          ))}
        </div>
        {sorted.map((row, i) => (
          <div key={row.team} style={{
            display: "grid", minWidth: 720, gridTemplateColumns: "1.2fr 1fr 1fr 1fr 1.2fr 1fr",
            padding: "16px 22px", borderBottom: i < sorted.length - 1 ? "1px solid #14141e" : "none",
            transition: "background 0.15s",
          }}>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: 13, fontWeight: 700, color: "#f0f0f8" }}>{row.team}</span>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: 13, color: sort === "cost" ? "#00d4aa" : "#a0a0c0" }}>${row.cost.toLocaleString("en-US")}</span>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: 13, color: sort === "tokens" ? "#f5a623" : "#a0a0c0" }}>{(row.tokens/1000).toFixed(1)}M</span>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: 13, color: sort === "calls" ? "#4a9eff" : "#a0a0c0" }}>{row.calls.toLocaleString("en-US")}</span>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#a6a6bc" }}>{row.model}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ flex: 1, height: 4, background: "#1e1e2e", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${row.quality}%`, height: "100%", background: row.quality >= 90 ? "#00d4aa" : row.quality >= 85 ? "#f5a623" : "#e05fff", borderRadius: 4 }} />
              </div>
              <span style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: row.quality >= 90 ? "#00d4aa" : row.quality >= 85 ? "#f5a623" : "#e05fff", fontWeight: 600, minWidth: 32 }}>{row.quality}%</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 16, background: "#0a0d0f", border: "1px solid #1a2a22", borderRadius: 12, padding: "16px 22px", display: "flex", gap: 12, alignItems: "center" }}>

        <div>
          <div style={{ fontFamily: "Arial, sans-serif", fontSize: 12, fontWeight: 700, color: "#00d4aa", marginBottom: 2 }}>Budget check</div>
          <div style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#606080", lineHeight: 1.5 }}>
            Data has spent $1,580 of its $1,500 budget. Support made the most calls, but spent $890. Call volume alone does not explain the difference.
          </div>
        </div>
      </div>
    </div>
  );
}

function Models() {
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "Arial, sans-serif", fontSize: 24, fontWeight: 800, color: "#f0f0f8", letterSpacing: "-0.5px", marginBottom: 4 }}>Models</h1>
        <p style={{ fontFamily: "Arial, sans-serif", fontSize: 13, color: "#a6a6bc" }}>1 to 30 May · Fictional scores and latency, for illustration only</p>
      </div>

      <div className="pair" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {MODEL_BREAKDOWN.map(m => (

<div key={m.model} style={{ background: "#0f0f1a", border: "1px solid #1e1e2e", borderRadius: 12, padding: "20px 22px", position: "relative" }}>

<div style={{ fontFamily: "Arial, sans-serif", fontSize: 15, fontWeight: 800, color: "#f0f0f8", marginBottom: 16 }}>{m.model}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { label: "Monthly Cost", value: `$${m.cost.toLocaleString("en-US")}`, color: m.color },
                { label: "Quality Score", value: `${m.quality}%`, color: m.quality >= 90 ? "#00d4aa" : m.quality >= 85 ? "#f5a623" : "#e05fff" },
                { label: "Avg Latency", value: m.latency, color: "#a0a0c0" },
                { label: "Total Calls", value: m.calls.toLocaleString("en-US"), color: "#a0a0c0" },
              ].map(s => (
                <div key={s.label}>
                  <div style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#acacc5", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontFamily: "Arial, sans-serif", fontSize: 18, fontWeight: 700, color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Alerts() {
  const [alerts, setAlerts] = useState(ALERTS);
  const dismiss = id => setAlerts(a => a.filter(x => x.id !== id));

  const severityColor = s => s === "high" ? "#e05fff" : s === "medium" ? "#f5a623" : "#00d4aa";
  const severityBg = s => s === "high" ? "#1a0020" : s === "medium" ? "#1a1000" : "#001a12";

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "Arial, sans-serif", fontSize: 24, fontWeight: 800, color: "#f0f0f8", letterSpacing: "-0.5px", marginBottom: 4 }}>Alerts</h1>
        <p style={{ fontFamily: "Arial, sans-serif", fontSize: 13, color: "#a6a6bc" }}>{alerts.length} active alerts · Sample events · Reopen this tab to reset</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {alerts.map(a => (
          <div key={a.id} style={{
            background: severityBg(a.severity),
            border: `1px solid ${severityColor(a.severity)}33`,
            borderLeft: `3px solid ${severityColor(a.severity)}`,
            borderRadius: 10, padding: "16px 20px",
            display: "flex", alignItems: "center", gap: 14,
          }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: severityColor(a.severity), flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "Arial, sans-serif", fontSize: 13, color: "#d0d0e8", fontWeight: 500, marginBottom: 3 }}>{a.msg}</div>
              <div style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#acacc5" }}>{a.time} · {a.severity} severity</div>
            </div>
            <span style={{
              fontSize: 12, padding: "3px 10px", borderRadius: 20,
              fontFamily: "Arial, sans-serif", fontWeight: 700,
              background: `${severityColor(a.severity)}22`, color: severityColor(a.severity),
              textTransform: "uppercase", letterSpacing: "0.5px",
            }}>{a.severity}</span>
            <button aria-label={`Dismiss ${a.msg}`} onClick={() => dismiss(a.id)} style={{
              background: "none", border: "none", color: "#acacc5", cursor: "pointer", fontSize: 16, lineHeight: 1,
            }}>×</button>
          </div>
        ))}

        {alerts.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#acacc5", fontFamily: "Arial, sans-serif", fontSize: 14 }}>
            ✓ All clear — no active alerts
          </div>
        )}

        <div style={{ marginTop: 8, background: "#0f0f1a", border: "1px solid #1e1e2e", borderRadius: 12, padding: "18px 22px" }}>
          <div style={{ fontFamily: "Arial, sans-serif", fontSize: 13, fontWeight: 700, color: "#f0f0f8", marginBottom: 14 }}>Alert Rules</div>
          {[
            { rule: "Cost spike > 50% vs 7-day avg", status: "active" },
            { rule: "Monthly budget exceeded", status: "active" },
            { rule: "Quality score drops below 85%", status: "active" },
            { rule: "Latency > 3s on any model", status: "paused" },
          ].map(r => (
            <div key={r.rule} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid #14141e" }}>
              <span style={{ fontFamily: "Arial, sans-serif", fontSize: 12, color: "#606080" }}>{r.rule}</span>
              <span style={{
                fontSize: 12, padding: "2px 8px", borderRadius: 20,
                fontFamily: "Arial, sans-serif", fontWeight: 600,
                background: r.status === "active" ? "#001a12" : "#141414",
                color: r.status === "active" ? "#00d4aa" : "#acacc5",
              }}>{r.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// App Shell
export default function App() {
  const [active, setActive] = useState("Overview");
  const views = { Overview: <Overview />, Teams: <Teams />, Models: <Models />, Alerts: <Alerts /> };

  return (
    <>
      <style>{`
        .sample {margin-left:auto;color:#68e6ce;font:600 13px Arial}
        @media(max-width:760px){
          header {padding:10px 14px 0!important;height:90px!important;flex-wrap:wrap;gap:0!important}
          header>div:nth-child(2){order:3;width:100%;justify-content:space-between;gap:0!important;height:42px!important}
          main{padding:112px 14px 24px!important}
          .cards{grid-template-columns:repeat(2,minmax(0,1fr))!important}
          .pair{grid-template-columns:1fr!important}
          .cards>div{padding:14px 10px!important}
          .cards>div>div{font-size:12px!important}
          .cards>div>div:nth-child(3){font-size:21px!important}
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e1e2e; border-radius: 2px; }
      `}</style>
      <div style={{ minHeight: "100vh", background: "#0a0a0f" }}>
        <Topbar active={active} setActive={setActive} />
        <main style={{ paddingTop: 56, maxWidth: 960, margin: "0 auto", padding: "80px 32px 48px" }}>
          {views[active]}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);

