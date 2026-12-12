import { useEffect, useState, useCallback } from "react";
import { BrowserProvider, Contract, formatEther, parseEther } from "ethers";

const TOKEN = import.meta.env.VITE_TOKEN;
const BOUNTY = import.meta.env.VITE_BOUNTY;
const TOKEN_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function approve(address,uint256) returns (bool)",
  "function faucet()",
];
const BOUNTY_ABI = [
  "function owner() view returns (address)",
  "function challengeCount() view returns (uint256)",
  "function reportCount() view returns (uint256)",
  "function challenges(uint256) view returns (address company,string title,string description,uint256 pool,bool open)",
  "function reports(uint256) view returns (uint256 challengeId,address hacker,string details,uint256 reward,uint8 status)",
  "function joined(uint256,address) view returns (bool)",
  "function getLeaderboard() view returns (address[],uint256[],uint256[])",
  "function createChallenge(string,string) returns (uint256)",
  "function fundChallenge(uint256,uint256)",
  "function closeChallenge(uint256)",
  "function joinChallenge(uint256)",
  "function submitReport(uint256,string) returns (uint256)",
  "function reviewReport(uint256,bool,uint256)",
];
const STATUS = ["Pending", "Accepted", "Rejected"];
const short = (a) => a.slice(0, 6) + "…" + a.slice(-4);

export default function App() {
  const [acct, setAcct] = useState(null);
  const [c, setC] = useState(null); // { token, bounty }
  const [admin, setAdmin] = useState("");
  const [bal, setBal] = useState("0");
  const [tab, setTab] = useState("challenges");
  const [challenges, setChallenges] = useState([]);
  const [reports, setReports] = useState([]);
  const [board, setBoard] = useState([]);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ title: "", description: "" });

  const load = useCallback(async (ct, me) => {
    const n = Number(await ct.bounty.challengeCount());
    const list = [];
    for (let i = 0; i < n; i++) {
      const ch = await ct.bounty.challenges(i);
      list.push({ id: i, company: ch.company, title: ch.title, description: ch.description, pool: ch.pool, open: ch.open, joined: await ct.bounty.joined(i, me) });
    }
    setChallenges(list);
    const rn = Number(await ct.bounty.reportCount());
    const rl = [];
    for (let i = 0; i < rn; i++) { const r = await ct.bounty.reports(i); rl.push({ id: i, challengeId: Number(r.challengeId), hacker: r.hacker, details: r.details, reward: r.reward, status: STATUS[Number(r.status)] }); }
    setReports(rl);
    const [a, e, b] = await ct.bounty.getLeaderboard();
    setBoard(a.map((x, i) => ({ addr: x, earned: e[i], bugs: b[i] })).sort((p, q) => (q.earned > p.earned ? 1 : -1)));
    setBal(formatEther(await ct.token.balanceOf(me)));
    setAdmin((await ct.bounty.owner()).toLowerCase());
  }, []);

  async function connect() {
    if (!window.ethereum) return setMsg({ err: true, t: "MetaMask not found. Install it and reload." });
    try {
      const provider = new BrowserProvider(window.ethereum);
      const [me] = await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const ct = { token: new Contract(TOKEN, TOKEN_ABI, signer), bounty: new Contract(BOUNTY, BOUNTY_ABI, signer) };
      setAcct(me); setC(ct); await load(ct, me);
    } catch (e) { setMsg({ err: true, t: e.shortMessage || e.message }); }
  }

  useEffect(() => {
    if (!window.ethereum) return;
    const h = () => window.location.reload();
    window.ethereum.on?.("accountsChanged", h);
    return () => window.ethereum.removeListener?.("accountsChanged", h);
  }, []);

  // run a transaction, wait for confirmation, refresh state
  async function tx(label, fn) {
    setBusy(true); setMsg({ t: `${label}… confirm in MetaMask` });
    try {
      const t = await fn(); await t.wait();
      setMsg({ t: `${label}: done. Tx ${short(t.hash)}` });
      await load(c, acct);
    } catch (e) { setMsg({ err: true, t: e.reason || e.shortMessage || e.message }); }
    setBusy(false);
  }

  const isAdmin = acct && acct.toLowerCase() === admin;

  return (
    <main>
      <header>
        <div><h1>BugBountyX</h1><p className="sub">Find bugs. Get paid in BBX.</p></div>
        {acct ? (
          <div className="row">
            <span><b>{Number(bal).toFixed(2)} BBX</b> · {short(acct)}{isAdmin && " (admin)"}</span>
            <button className="alt" disabled={busy} onClick={() => tx("Claim 1000 BBX", () => c.token.faucet())}>Get test BBX</button>
          </div>
        ) : <button onClick={connect}>Connect MetaMask</button>}
      </header>

      {msg && <div className={"msg" + (msg.err ? " err" : "")} role="status">{msg.t}</div>}
      {!acct ? <p>Connect your wallet on the Sepolia network to see open challenges.</p> : (<>
        <nav>{["challenges", "reports", "leaderboard"].map((t) => <button key={t} className={"tab" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}</nav>

        {tab === "challenges" && (<>
          <h2>New challenge</h2>
          <div className="item">
            <input placeholder="Title (e.g. Find XSS on our login page)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <textarea rows={2} placeholder="Scope and rules" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ marginTop: 8 }} />
            <div className="row"><button disabled={busy || !form.title} onClick={() => tx("Create challenge", () => c.bounty.createChallenge(form.title, form.description))}>Create challenge</button></div>
          </div>
          <h2>Challenges</h2>
          {challenges.length === 0 && <p>No challenges yet. Create the first one above.</p>}
          {challenges.map((ch) => <Challenge key={ch.id} ch={ch} me={acct} c={c} tx={tx} busy={busy} />)}
        </>)}

        {tab === "reports" && (<>
          <h2>{isAdmin ? "Review reports" : "Reports"}</h2>
          {reports.length === 0 && <p>No reports submitted yet.</p>}
          {reports.map((r) => <Report key={r.id} r={r} isAdmin={isAdmin} c={c} tx={tx} busy={busy} title={challenges[r.challengeId]?.title} />)}
        </>)}

        {tab === "leaderboard" && (<>
          <h2>Top hackers</h2>
          {board.length === 0 ? <p>No accepted reports yet.</p> : (
            <table><thead><tr><th>#</th><th>Hacker</th><th>Bugs</th><th>BBX earned</th></tr></thead>
              <tbody>{board.map((h, i) => <tr key={h.addr}><td>{i + 1}</td><td>{short(h.addr)}</td><td>{String(h.bugs)}</td><td>{formatEther(h.earned)}</td></tr>)}</tbody></table>)}
        </>)}
      </>)}
    </main>
  );
}

function Challenge({ ch, me, c, tx, busy }) {
  const [amt, setAmt] = useState("100");
  const [text, setText] = useState("");
  const mine = ch.company.toLowerCase() === me.toLowerCase();
  return (
    <div className={"item" + (ch.open ? "" : " closed")}>
      <h3>{ch.title}</h3>
      <div>{ch.description}</div>
      <div className="sub">By {short(ch.company)} · Reward pool <span className="pool">{formatEther(ch.pool)} BBX</span>{!ch.open && " · Closed"}</div>
      {ch.open && mine && (
        <div className="row">
          <input className="num" type="number" min="1" value={amt} onChange={(e) => setAmt(e.target.value)} aria-label="Amount of BBX" />
          <button disabled={busy} onClick={() => tx("Fund challenge", async () => {
            const a = await c.token.approve(await c.bounty.getAddress(), parseEther(amt)); await a.wait();
            return c.bounty.fundChallenge(ch.id, parseEther(amt));
          })}>Add BBX to pool</button>
          <button className="alt" disabled={busy} onClick={() => tx("Close challenge", () => c.bounty.closeChallenge(ch.id))}>Close and refund</button>
        </div>)}
      {ch.open && !mine && !ch.joined && <div className="row"><button disabled={busy} onClick={() => tx("Join challenge", () => c.bounty.joinChallenge(ch.id))}>Join challenge</button></div>}
      {ch.open && ch.joined && (
        <div className="row"><textarea rows={2} placeholder="Describe the bug, where it is, and how to reproduce it" value={text} onChange={(e) => setText(e.target.value)} />
          <button disabled={busy || !text} onClick={() => tx("Submit report", () => c.bounty.submitReport(ch.id, text))}>Submit report</button></div>)}
    </div>
  );
}

function Report({ r, isAdmin, c, tx, busy, title }) {
  const [reward, setReward] = useState("50");
  return (
    <div className="item">
      <h3>{title || `Challenge #${r.challengeId}`}</h3>
      <div>{r.details}</div>
      <div className="sub">From {short(r.hacker)} · <span className={"st " + r.status}>{r.status}</span>{r.status === "Accepted" && ` · ${formatEther(r.reward)} BBX paid`}</div>
      {isAdmin && r.status === "Pending" && (
        <div className="row">
          <input className="num" type="number" min="1" value={reward} onChange={(e) => setReward(e.target.value)} aria-label="Reward in BBX" />
          <button disabled={busy} onClick={() => tx("Accept report", () => c.bounty.reviewReport(r.id, true, parseEther(reward)))}>Accept and pay</button>
          <button className="bad" disabled={busy} onClick={() => tx("Reject report", () => c.bounty.reviewReport(r.id, false, 0))}>Reject</button>
        </div>)}
    </div>
  );
}
