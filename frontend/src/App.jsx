import { useEffect, useState } from "react";
import {
  ShieldCheck, LayoutDashboard, Network, BrainCircuit,
  Bell, FileText, Settings, LogOut, Search,
  Activity, AlertTriangle, CheckCircle2, UploadCloud,
  Download, Menu
} from "lucide-react";
import { apiRequest, clearAccessToken, hasAccessToken, saveAccessToken } from "./api";

const menu = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Network Monitoring", icon: Network },
  { name: "AI Threat Detection", icon: BrainCircuit },
  { name: "Security Alerts", icon: Bell },
  { name: "Reports", icon: FileText },
  { name: "Settings", icon: Settings }
];

function getInitials(name) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Sidebar({ page, setPage, logout, user }) {
  return (
    <aside className="sidebar">
      <div className="logo">
        <ShieldCheck size={25} />
        <span>CyberSentry <b>AI</b></span>
      </div>

      <p className="nav-title">WORKSPACE</p>

      {menu.map(item => {
        const Icon = item.icon;

        return (
          <button
            key={item.name}
            className={`nav-item ${page === item.name ? "active" : ""}`}
            onClick={() => setPage(item.name)}
            aria-current={page === item.name ? "page" : undefined}
          >
            <Icon size={18} />
            {item.name}
          </button>
        );
      })}

      <div className="sidebar-bottom">
        <div className="profile">
          <div className="avatar">{getInitials(user?.name)}</div>
          <div>
            <b>{user?.name || "Security Analyst"}</b>
            <small>Security Analyst</small>
          </div>
        </div>

        <button className="nav-item" onClick={logout}>
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );
}

function Header({ page, onMenu }) {
  return (
    <header className="header">
      <button className="mobile-menu-btn" onClick={onMenu} aria-label="Open navigation">
        <Menu size={20} />
      </button>
      <div>
        <small className="breadcrumb">Workspace <span>/</span> {page}</small>
        <h2>{page}</h2>
      </div>

      <div className="header-right">
        <div className="search">
          <Search size={16} />
          <input placeholder="Search events, IPs..." />
        </div>

        <span className="status"><i />All systems operational</span>

        <button className="icon-button notification-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>
      </div>
    </header>
  );
}

function StatCard({ title, value, icon: Icon, color, change }) {
  return (
    <div className="stat-card">
      <div className="stat-heading">
        <span>{title}</span>
        <span className="stat-icon" style={{ "--icon-color": color }}><Icon size={19} /></span>
      </div>

      <h2>{value}</h2>

      <small>{change}</small>
    </div>
  );
}

function Dashboard() {
  return (
    <>
      <div className="welcome">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h3>Security at a glance</h3>
          <p>Monitor network health and review recent threat activity.</p>
        </div>
        <span className="overview-date"><span /> Monitoring overview</span>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Network Records"
          value="2,481,920"
          icon={Network}
          color="#58aaff"
          change="+12.8% vs last 24h"
        />

        <StatCard
          title="Normal Activities"
          value="2,467,310"
          icon={CheckCircle2}
          color="#22c55e"
          change="+8.4% vs last 24h"
        />

        <StatCard
          title="Suspicious Activities"
          value="14,198"
          icon={AlertTriangle}
          color="#f59e0b"
          change="+2.1% vs last 24h"
        />

        <StatCard
          title="Critical Alerts"
          value="12"
          icon={Bell}
          color="#ef4444"
          change="Needs attention"
        />
      </div>

      <div className="content-grid">
        <div className="panel activity-panel">
          <div className="panel-heading">
            <div><h3>Network activity</h3><p>Traffic patterns over the last 24 hours</p></div>
            <span className="panel-period">Last 24 hours</span>
          </div>

          <div className="chart-placeholder">
            <div className="chart-line"></div>
            <div className="chart-line second"></div>
            <div className="chart-labels">
              <span>00:00</span>
              <span>04:00</span>
              <span>08:00</span>
              <span>12:00</span>
              <span>16:00</span>
              <span>20:00</span>
            </div>
          </div>
        </div>

        <div className="panel distribution-panel">
          <div className="panel-heading"><div><h3>Threat distribution</h3><p>Events grouped by severity</p></div></div>

          <div className="donut">
            <div>
              <h2>412</h2>
              <small>Total Threats</small>
            </div>
          </div>

          <div className="legend">
            <span><i className="legend-dot critical-dot" />Critical <b>12%</b></span>
            <span><i className="legend-dot high-dot" />High <b>28%</b></span>
            <span><i className="legend-dot medium-dot" />Medium <b>35%</b></span>
            <span><i className="legend-dot low-dot" />Low <b>25%</b></span>
          </div>
        </div>
      </div>

      <div className="panel events-panel">
        <div className="panel-heading"><div><h3>Recent security events</h3><p>Latest activity requiring review</p></div><span className="event-count">3 events</span></div>

        <div className="table-wrap"><table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Source IP</th>
              <th>Target Asset</th>
              <th>Threat Vector</th>
              <th>Severity</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>11:42:08</td>
              <td>192.168.1.105</td>
              <td>DB Server</td>
              <td>SSH Credential Stuffing</td>
              <td><span className="severity critical">Critical</span></td>
            </tr>

            <tr>
              <td>11:38:21</td>
              <td>45.83.12.40</td>
              <td>API Gateway</td>
              <td>Anomalous TLS Activity</td>
              <td><span className="severity high">High</span></td>
            </tr>

            <tr>
              <td>11:31:54</td>
              <td>10.0.0.24</td>
              <td>Web Server</td>
              <td>TCP SYN Port Scanning</td>
              <td><span className="severity medium">Medium</span></td>
            </tr>
          </tbody>
        </table></div>
      </div>
    </>
  );
}

function NetworkMonitoring() {
  return (
    <div className="panel">
      <h3>Network Monitoring</h3>
      <p>Monitor network traffic and connected devices.</p>

      <div className="stats-grid">
        <StatCard title="Incoming Traffic" value="14.8 Gbps"
          icon={Activity} color="#22d3ee" change="Network throughput" />
        <StatCard title="Outgoing Traffic" value="6.4 Gbps"
          icon={Network} color="#58aaff" change="Network throughput" />
      </div>

      <h3>Network Activity Records</h3>
        <div className="table-wrap"><table>
        <thead>
          <tr>
            <th>Source IP</th>
            <th>Destination IP</th>
            <th>Protocol</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>192.168.1.10</td><td>10.0.0.20</td><td>TCP</td><td className="normal">Normal</td></tr>
          <tr><td>45.83.12.40</td><td>10.0.0.15</td><td>UDP</td><td className="high">Suspicious</td></tr>
          <tr><td>172.16.0.18</td><td>10.0.0.30</td><td>DNS</td><td className="critical">Critical</td></tr>
        </tbody>
        </table></div>
    </div>
  );
}

function ThreatDetection() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyzeFile() {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    const data = new FormData();
    data.append("file", file);
    try {
      const prediction = await apiRequest("/api/detection/analyze", { method: "POST", body: data });
      setResult(prediction);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel">
      <h3>AI Threat Detection</h3>
      <p>Upload network data to analyze suspicious activities.</p>

      <label className="upload-box">
        <UploadCloud size={35} />
        <h3>{file ? file.name : "Upload Network Dataset"}</h3>
        <p>Choose a CSV file from your computer.</p>
        <input
          type="file"
          accept=".csv"
        onChange={e => {
          setFile(e.target.files?.[0] || null);
          setResult(null);
          setError("");
          }}
        />
      </label>

      <button
        className="primary-btn"
        disabled={!file || loading}
        onClick={analyzeFile}
      >
        {loading ? "Analyzing CSV…" : "Analyze Network Data"}
      </button>

      {error && <div className="result error-result"><AlertTriangle size={18} /><span>{error}</span></div>}
      {result && (
        <div className="result">
          <CheckCircle2 />
          <div><b>Analysis complete</b><p>{result.total_rows} rows checked. Predicted label counts: {Object.entries(result.class_counts).map(([label, count]) => `${label}: ${count}`).join(" · ")}</p></div>
        </div>
      )}
      {result?.predictions?.length > 0 && <div className="table-wrap prediction-table"><table><thead><tr><th>CSV row</th><th>Predicted label</th><th>Model confidence</th></tr></thead><tbody>{result.predictions.slice(0, 25).map((prediction) => <tr key={prediction.row}><td>{prediction.row}</td><td>{prediction.prediction}</td><td>{prediction.confidence == null ? "—" : `${(prediction.confidence * 100).toFixed(1)}%`}</td></tr>)}</tbody></table>{result.predictions.length > 25 && <p>Showing the first 25 of {result.predictions.length} results.</p>}</div>}
    </div>
  );
}

function SecurityAlerts() {
  const alerts = [
    ["SSH Credential Stuffing", "Critical", "192.168.1.105"],
    ["Anomalous TLS Activity", "High", "45.83.12.40"],
    ["TCP SYN Port Scanning", "Medium", "10.0.0.24"],
    ["DNS Tunneling Attempt", "Critical", "172.16.0.18"]
  ];

  return (
    <div className="panel">
      <h3>Security Alerts</h3>
      <p>Review suspicious network activities.</p>

      {alerts.map((alert, i) => (
        <div className="alert-item" key={i}>
          <AlertTriangle color="#f59e0b" />
          <div>
            <b>{alert[0]}</b>
            <p>Source IP: {alert[2]}</p>
          </div>
          <span className={`severity ${alert[1].toLowerCase()}`}>
            {alert[1]}
          </span>
        </div>
      ))}
    </div>
  );
}

function Reports() {
  return (
    <div className="panel">
      <h3>Security Reports</h3>
      <p>View network analysis and threat detection reports.</p>

      <div className="stats-grid">
        <StatCard title="Total Events" value="2.48M"
          icon={Activity} color="#58aaff" change="Analyzed records" />
        <StatCard title="Threats Detected" value="14,610"
          icon={AlertTriangle} color="#f59e0b" change="Detected records" />
        <StatCard title="Resolved Threats" value="13,982"
          icon={CheckCircle2} color="#22c55e" change="Resolved records" />
      </div>

      <button className="primary-btn">
        <Download size={16} /> Export Report
      </button>
    </div>
  );
}

function SettingsPage() {
  return (
    <div className="panel">
      <h3>Settings</h3>
      <p>Manage your account information.</p>

      <label className="settings-label">
        Full Name
        <input defaultValue="Elena Vance" />
      </label>

      <label className="settings-label">
        Email Address
        <input defaultValue="elena@example.com" />
      </label>

      <label className="settings-label">
        Role
        <input defaultValue="Security Analyst" />
      </label>

      <button className="primary-btn">Save Changes</button>
    </div>
  );
}

function Login({ onLogin }) {
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (register && password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const path = register ? "/api/auth/register" : "/api/auth/login";
      const body = register ? { name, email, password } : { email, password };
      const response = await apiRequest(path, { method: "POST", body: JSON.stringify(body) });
      saveAccessToken(response.access_token);
      onLogin(response.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <ShieldCheck size={40} />
        <h2>{register ? "Create Account" : "Analyst Sign In"}</h2>
        <p>Welcome to CyberSentry AI Security Platform</p>

        {register && <input aria-label="Full name" placeholder="Full Name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required />}
        <input aria-label="Email address" type="email" placeholder="Email Address" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <input aria-label="Password" type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={register ? 8 : 1} required />
        {register && <input aria-label="Confirm password" type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} required />}

        {error && <div className="result error-result" role="alert"><AlertTriangle size={18} />{error}</div>}
        <button className="primary-btn" type="submit" disabled={loading}>
          {loading ? "Please wait…" : register ? "Create Account" : "Sign In"}
        </button>

        <p>
          {register ? "Already registered?" : "New user?"}
          <button className="link-btn" type="button" onClick={() => { setRegister(!register); setError(""); }}>
            {register ? "Sign In" : "Create Account"}
          </button>
        </p>
      </form>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() => hasAccessToken());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!hasAccessToken()) return undefined;
    let active = true;
    apiRequest("/api/auth/me")
      .then((account) => {
        if (!active) return;
        setUser(account);
        setLoggedIn(true);
      })
      .catch(() => {
        if (!active) return;
        clearAccessToken();
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (checkingSession) {
    return (
      <div className="login-page">
        <div className="login-card">
          <ShieldCheck size={40} />
          <h2>CyberSentry AI</h2>
          <p>Restoring session…</p>
        </div>
      </div>
    );
  }

  if (!loggedIn) {
    return <Login onLogin={(account) => { setUser(account); setLoggedIn(true); }} />;
  }

  let content;

  switch (page) {
    case "Network Monitoring":
      content = <NetworkMonitoring />;
      break;
    case "AI Threat Detection":
      content = <ThreatDetection />;
      break;
    case "Security Alerts":
      content = <SecurityAlerts />;
      break;
    case "Reports":
      content = <Reports />;
      break;
    case "Settings":
      content = <SettingsPage />;
      break;
    default:
      content = <Dashboard />;
  }

  return (
    <div className={`app ${mobileMenuOpen ? "menu-open" : ""}`}>
      <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} />
      <Sidebar
        page={page}
        user={user}
        setPage={(nextPage) => { setPage(nextPage); setMobileMenuOpen(false); }}
        logout={() => { clearAccessToken(); setUser(null); setLoggedIn(false); setMobileMenuOpen(false); }}
      />

      <main className="main">
        <Header page={page} onMenu={() => setMobileMenuOpen(true)} />

        <div className="page-content">
          {content}
        </div>

        <footer>
          © 2026 CyberSentry AI <span>Security Operations Platform</span>
        </footer>
      </main>
    </div>
  );
}
