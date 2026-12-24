"use client";

import { useState } from "react";
import { LISTINGS, MESSAGES, NOW, TEAM, type Channel, type Message } from "@/lib/data";
import { bookingStatus, time, waited } from "@/lib/format";
import type { TriageResult } from "@/lib/issue";
import { TIERS } from "@/lib/rank";

const MAX_ADDED = 5;
const listing = (id: string | null) => LISTINGS.find((l) => l.id === id);

export default function Page() {
  const [added, setAdded] = useState<Message[]>([]);
  const [result, setResult] = useState<TriageResult | null>(null);
  // Issues are identified by their suggested position, so the original ranking is never lost.
  const [order, setOrder] = useState<number[]>([]);
  const [moved, setMoved] = useState<Set<number>>(new Set());
  const [assigned, setAssigned] = useState<Record<number, string>>({});
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [text, setText] = useState("");
  const [channel, setChannel] = useState<Channel>("guest");
  const [listingId, setListingId] = useState("");

  const inbox = [...added].reverse().concat(MESSAGES);
  const byId = new Map(inbox.map((m) => [m.id, m]));
  const suggested = result?.issues.map((_, i) => i) ?? [];

  function show(next: TriageResult | null) {
    setResult(next);
    setOrder(next?.issues.map((_, i) => i) ?? []);
    setMoved(new Set());
    setAssigned({});
    setStatus(next ? `${next.issues.length} issues found, most urgent first.` : "");
  }

  function move(id: number, step: -1 | 1) {
    const from = order.indexOf(id);
    const to = from + step;
    const next = [...order];
    [next[from], next[to]] = [next[to], next[from]];
    setOrder(next);
    setMoved(new Set(moved).add(id));
    setStatus(`Moved to position ${to + 1}: ${result?.issues[id].problem}`);
    // The card moves in the page, so put keyboard focus back on it.
    const atEdge = to === 0 || to === next.length - 1;
    const button = (step === -1) !== atEdge ? "up" : "down";
    requestAnimationFrame(() => document.getElementById(`${button}-${id}`)?.focus());
  }

  async function findIssues() {
    setLoading(true);
    setError("");
    show(null);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ added: added.map(({ id, channel, listingId, text }) => ({ id, channel, listingId, text })) }),
      });
      const data = await res.json();
      if (res.ok) show(data);
      else setError(data.error);
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function addMessage(e: React.FormEvent) {
    e.preventDefault();
    setAdded([...added, { id: `new${added.length + 1}`, channel, from: "Added by you", listingId: listingId || null, at: NOW, text: text.trim() }]);
    setText("");
    show(null); // the old list no longer matches the inbox
  }

  return (
    <main>
      <header>
        <h1>Fix First</h1>
        <p className="muted">Every maintenance issue from every channel, in the order to fix them.</p>
        <p className="note">Sample data, all made up. Demo time: Thu 16 Jul, 14:00.</p>
      </header>

      <div className="columns">
        <section aria-labelledby="issues-title">
          <h2 id="issues-title">Fix in this order{result && ` (${result.issues.length})`}</h2>
          <button onClick={findIssues} disabled={loading}>
            {loading ? "Reading the inbox…" : `Find issues in ${inbox.length} messages`}
          </button>
          <details className="rules">
            <summary>How the ranking works</summary>
            <ol>{TIERS.map((t) => <li key={t}>{t}</li>)}</ol>
            <p className="muted">The AI reads the messages and states the facts. These fixed rules and the booking data set the order.</p>
          </details>
          <div aria-live="polite">
            {error && <p className="error">{error}</p>}
            <p className="muted">{status}</p>
          </div>
          {result && result.unreadIds.length > 0 && (
            <p className="error">{result.unreadIds.length} messages could not be sorted. Read them in the inbox.</p>
          )}
          {moved.size > 0 && (
            <button className="secondary" onClick={() => { setOrder(suggested); setMoved(new Set()); setStatus("Suggested order restored."); }}>
              Restore suggested order
            </button>
          )}
          <div className="cards">
            {result && order.map((id, position) => {
              const issue = result.issues[id];
              const l = listing(issue.listing_id);
              const sources = issue.source_ids.map((s) => byId.get(s)).filter((m) => m !== undefined).sort((x, y) => x.at.localeCompare(y.at));
              return (
                <article className="card" key={id}>
                  {!l && <p className="flag">Needs human check: listing unclear</p>}
                  <h3>{position + 1}. {issue.problem}</h3>
                  <p>
                    <strong>{l?.name ?? "Listing unclear"}</strong> · {issue.category}
                  </p>
                  {l && <p className="muted">{bookingStatus(l)}</p>}
                  <p className="why"><strong>Why here:</strong> {issue.reason} <span className="muted">(rule {issue.tier})</span></p>
                  <p><strong>Next step:</strong> {issue.next_step}</p>
                  {moved.has(id) && <p className="muted">Moved by you. Suggested position: {id + 1}.</p>}
                  {issue.urgency_signals.length > 0 && (
                    <ul>{issue.urgency_signals.map((s, j) => <li key={j}>{s}</li>)}</ul>
                  )}
                  <details className="sources" open={!l}>
                    <summary>{sources.length === 1 ? "1 original message" : `${sources.length} original messages, merged`}</summary>
                    {sources.map((m) => (
                      <blockquote key={m.id}>
                        <span className="muted">{time(m.at)} · {m.channel} · {m.from}</span>
                        <br />
                        {m.text}
                      </blockquote>
                    ))}
                  </details>
                  <div className="actions">
                    <select
                      aria-label={`Assign: ${issue.problem}`}
                      value={assigned[id] ?? ""}
                      onChange={(e) => setAssigned({ ...assigned, [id]: e.target.value })}
                    >
                      <option value="">Assign to…</option>
                      {TEAM.map((t) => <option key={t}>{t}</option>)}
                    </select>
                    <button id={`up-${id}`} className="secondary" disabled={position === 0} onClick={() => move(id, -1)} aria-label={`Move up: ${issue.problem}`}>
                      Move up
                    </button>
                    <button id={`down-${id}`} className="secondary" disabled={position === order.length - 1} onClick={() => move(id, 1)} aria-label={`Move down: ${issue.problem}`}>
                      Move down
                    </button>
                  </div>
                  {assigned[id] && sources[0] && (
                    <p className="done">Assigned to {assigned[id].toLowerCase().replace("ac ", "AC ")}, {waited(sources[0].at)} after the first report</p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="inbox-title">
          <h2 id="inbox-title">Inbox ({inbox.length})</h2>
          <details>
            <summary>Add a message</summary>
            <form onSubmit={addMessage}>
              <label htmlFor="text">Message</label>
              <textarea id="text" rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
              <label htmlFor="channel">From</label>
              <select id="channel" value={channel} onChange={(e) => setChannel(e.target.value as Channel)}>
                <option value="guest">Guest</option>
                <option value="cleaner">Cleaner</option>
                <option value="owner">Owner</option>
                <option value="review">Review</option>
              </select>
              <label htmlFor="listing">Listing</label>
              <select id="listing" value={listingId} onChange={(e) => setListingId(e.target.value)}>
                <option value="">Not known</option>
                {LISTINGS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <button disabled={loading || !text.trim() || added.length >= MAX_ADDED}>Add to inbox</button>
              {added.length >= MAX_ADDED && <p className="muted">You can add up to {MAX_ADDED} messages.</p>}
            </form>
          </details>
          {inbox.map((m) => (
            <article className="message" key={m.id}>
              <p className="muted">
                {time(m.at)} · {m.channel} · {m.from}
                {m.listingId && ` · ${listing(m.listingId)?.name}`}
              </p>
              <p>{m.text}</p>
              {result?.notIssueIds.includes(m.id) && <p className="tag">Not an issue</p>}
              {result?.unreadIds.includes(m.id) && <p className="tag warn">Not sorted. Read this one yourself.</p>}
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
