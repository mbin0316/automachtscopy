import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { Eyebrow, Reveal } from './primitives';

/* ---- Metric card --------------------------------------------- */
const MetricCard: React.FC<{ label: string; value: string; sub?: string; icon: string; tile: string; live?: boolean }> = ({ label, value, sub, icon, tile, live }) => (
  <div className="dm">
    <div className="dm__head">
      <span className="dm__label">{label}</span>
      <span className={'dm__tile dm__tile--' + tile}><Icon name={icon} size={18} stroke={2} /></span>
    </div>
    <div className={'dm__value' + (value.length > 9 ? ' dm__value--sm' : '')}>{value}</div>
    {live && <span className="dm__live"><Icon name="arrow-up-right" size={13} stroke={2.4} />Live</span>}
    {sub && !live && <div className="dm__sub">{sub}</div>}
  </div>
);

/* ---- 7-day bar chart ----------------------------------------- */
const BarChart7: React.FC = () => {
  const days = [
    { d: 'Fri', g: 0, b: 0 }, { d: 'Sat', g: 0, b: 0 }, { d: 'Sun', g: 5.2, b: 0 },
    { d: 'Mon', g: 2.6, b: 1.8 }, { d: 'Tue', g: 6.4, b: 4.0 }, { d: 'Wed', g: 1.9, b: 1.6 },
    { d: 'Today', g: 3.1, b: 2.2 },
  ];
  const max = 8;
  return (
    <div className="dc__plot dc__plot--bars">
      <div className="dc__yaxis">{[8, 6, 4, 2, 0].map(n => <span key={n}>{n}</span>)}</div>
      <div className="dc__bars">
        {days.map((d, i) => (
          <div className="dc__col" key={i}>
            <div className="dc__pair">
              <div className="dc__bar dc__bar--g" style={{ height: (d.g / max * 100) + '%' }} />
              {d.b > 0 && <div className="dc__bar dc__bar--b" style={{ height: (d.b / max * 100) + '%' }} />}
            </div>
            <span className="dc__xlabel">{d.d}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---- 24h line chart ------------------------------------------ */
const LineChart24: React.FC = () => {
  const pts = [0, 0, 0, 1, 2, 1, 3, 4, 3, 2, 4, 3, 2, 1, 2, 3, 2, 1, 1, 0, 0, 0, 0, 0];
  const W = 560, H = 150, max = 4;
  const step = W / (pts.length - 1);
  const coords = pts.map((v, i) => [i * step, H - (v / max) * H]);
  const line = coords.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = line + ` L${W} ${H} L0 ${H} Z`;
  const labels = ['03:00', '07:00', '11:00', '15:00', '19:00', '23:00'];
  return (
    <div className="dc__plot">
      <div className="dc__yaxis">{[4, 3, 2, 1, 0].map(n => <span key={n}>{n}</span>)}</div>
      <div className="dc__linewrap">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="dc__svg">
          <defs>
            <linearGradient id="dcFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00A882" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#00A882" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map(g => <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} className="dc__grid" />)}
          <path d={area} fill="url(#dcFill)" />
          <path d={line} fill="none" stroke="#00A882" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <div className="dc__xrow">{labels.map(l => <span key={l}>{l}</span>)}</div>
      </div>
    </div>
  );
};

/* ---- Tool distribution --------------------------------------- */
const ToolDistribution: React.FC = () => {
  const tools = [
    { name: 'Calendar booking', pct: 58, c: 'var(--emerald)' },
    { name: 'FAQ lookup', pct: 23, c: 'var(--data-blue)' },
    { name: 'Call transfer', pct: 12, c: 'var(--data-purple)' },
    { name: 'SMS / WhatsApp', pct: 7, c: 'var(--brand-orange)' },
  ];
  return (
    <div className="dt">
      {tools.map((t, i) => (
        <div className="dt__row" key={i}>
          <div className="dt__top"><span>{t.name}</span><span className="dt__pct">{t.pct}%</span></div>
          <div className="dt__track"><div className="dt__fill" style={{ width: t.pct + '%', background: t.c }} /></div>
        </div>
      ))}
    </div>
  );
};

/* ---- Recent activity ----------------------------------------- */
const RecentActivity: React.FC = () => {
  const items = [
    { t: '2m ago', txt: 'Booked appointment · Tan Mei Ling', ok: 'ok' },
    { t: '14m ago', txt: 'Answered call · rescheduled booking', ok: 'ok' },
    { t: '38m ago', txt: 'FAQ answered · opening hours', ok: 'info' },
    { t: '1h ago', txt: 'Missed call · voicemail captured', ok: 'warn' },
    { t: '2h ago', txt: 'Booked appointment · Rajesh K.', ok: 'ok' },
  ];
  const dot: Record<string, string> = { ok: 'var(--emerald)', info: 'var(--data-blue)', warn: '#E0A100' };
  return (
    <div className="da">
      {items.map((it, i) => (
        <div className="da__row" key={i}>
          <span className="da__dot" style={{ background: dot[it.ok] }} />
          <span className="da__txt">{it.txt}</span>
          <span className="da__time">{it.t}</span>
        </div>
      ))}
    </div>
  );
};

/* ---- The Hub dashboard --------------------------------------- */
export const Dashboard: React.FC<{ embedded?: boolean }> = ({ embedded }) => {
  const [tab, setTab] = useState('Analytics');
  const [range, setRange] = useState('7 days');
  const ranges = ['24h', '7 days', '30 days', '1 year'];
  const tabs: [string, string][] = [['Analytics', 'bar-chart-3'], ['Call Log', 'phone'], ['Calendar', 'calendar']];
  return (
    <div className={'dash' + (embedded ? ' dash--embed' : '')}>
      {/* Sidebar */}
      <aside className="dash__side">
        <div className="dash__brand">
          <img src="/automach-logo-white.png" alt="automachAI" />
          <span className="dash__hubtag">The Hub</span>
        </div>
        <div className="dash__seclabel">Clients</div>
        <div className="dash__client is-active">
          <span className="dash__clientico"><Icon name="building-2" size={17} stroke={2} /></span>
          <div className="dash__clientmeta">
            <strong>Klinik Sejahtera</strong>
            <span>Petaling Jaya</span>
          </div>
          <span className="dash__online" />
        </div>
        <button className="dash__addclient"><Icon name="plus" size={15} stroke={2.4} />Add Client</button>
        <div className="dash__spacer" />
        <div className="dash__owner">
          <div className="dash__ownername">Aiman</div>
          <div className="dash__seclabel">Owner</div>
          <button type="button" className="dash__navrow"><Icon name="user" size={16} stroke={2} />Account</button>
          <button type="button" className="dash__navrow dash__navrow--danger"><Icon name="log-out" size={16} stroke={2} />Sign out</button>
        </div>
      </aside>

      {/* Main */}
      <div className="dash__main">
        <header className="dash__top">
          <button className="dash__collapse"><Icon name="chevron-left" size={16} stroke={2.4} /></button>
          <div className="dash__title">
            <h3>Klinik Sejahtera</h3>
            <p>Agent: Single-Prompt Agent · Petaling Jaya</p>
          </div>
          <div className="dash__search"><Icon name="search" size={16} stroke={2} /><input placeholder="Search contacts by name or phone…" /></div>
          <button className="dash__icobtn"><Icon name="bell" size={18} stroke={2} /></button>
          <span className="dash__livepill"><span className="dash__livedot" />Live</span>
        </header>

        <div className="dash__tabs">
          {tabs.map(([t, ic]) => (
            <button key={t} className={'dash__tab' + (tab === t ? ' is-active' : '')} onClick={() => setTab(t)}>
              <Icon name={ic} size={15} stroke={2} />{t}
            </button>
          ))}
        </div>

        <div className="dash__scroll">
          <section className="dash__card dash__metrics">
            <div className="dash__cardhead">
              <span className="dash__kicker">Key metrics</span>
              <div className="dash__range">
                {ranges.map(r => (
                  <button key={r} className={'dash__rangebtn' + (range === r ? ' is-active' : '')} onClick={() => setRange(r)}>{r}</button>
                ))}
              </div>
            </div>
            <div className="dash__mgrid">
              <MetricCard label="Calls (24h)" value="47" icon="phone-call" tile="green" />
              <MetricCard label="Bookings made" value="31" icon="calendar-check" tile="green" />
              <MetricCard label="Booking rate" value="66%" icon="activity" tile="purple" />
              <MetricCard label="Avg call duration" value="2m 14s" icon="clock" tile="amber" />
              <MetricCard label="Missed / failed" value="3" icon="phone-missed" tile="red" />
              <MetricCard label="Active agent" value="Single-Prompt Agent" icon="mic" tile="orange" live />
            </div>
          </section>

          <div className="dash__row2">
            <section className="dash__card dash__chart">
              <div className="dash__charttitle">Calls — past 24 hours</div>
              <LineChart24 />
            </section>
            <section className="dash__card dash__chart">
              <div className="dash__charttitle">Calls — past 7 days</div>
              <BarChart7 />
            </section>
          </div>

          <div className="dash__row2">
            <section className="dash__card">
              <div className="dash__charttitle">Tool distribution</div>
              <ToolDistribution />
            </section>
            <section className="dash__card">
              <div className="dash__charttitle">Recent activity</div>
              <RecentActivity />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---- Browser-framed dashboard preview (auto-scaling) --------- */
export const DashboardFrame: React.FC<{ baseW?: number; baseH?: number }> = ({ baseW = 1180, baseH = 720 }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / baseW)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [baseW]);
  return (
    <div className="bw">
      <div className="bw__bar">
        <span className="bw__dots"><i /><i /><i /></span>
        <span className="bw__url"><Icon name="lock" size={12} stroke={2.2} />app.automach.ai/hub</span>
        <span className="bw__spacer" />
      </div>
      <div className="bw__view" ref={wrapRef} style={{ height: baseH * scale }}>
        <div className="bw__scale" style={{ width: baseW, height: baseH, transform: `scale(${scale})` }}>
          <Dashboard embedded />
        </div>
      </div>
    </div>
  );
};

/* ---- App preview video --------------------------------------- */
export const AppPreviewVideo: React.FC<{ src?: string }> = ({ src = '/app-preview.mp4' }) => {
  const vref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = vref.current; if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <div className="bw bw--video">
      <div className="bw__bar">
        <span className="bw__dots"><i /><i /><i /></span>
        <span className="bw__url"><Icon name="lock" size={12} stroke={2.2} />app.automach.ai/hub</span>
        <span className="bw__live"><span className="bw__livedot" />Live</span>
      </div>
      <div className="bw__video">
        <video ref={vref} src={src} muted loop playsInline autoPlay preload="auto" />
      </div>
    </div>
  );
};

/* ---- Landing-page showcase section --------------------------- */
export const DashboardShowcase: React.FC = () => {
  const points = [
    { icon: 'shield-check', title: 'Built in-house', desc: 'We designed and built The Hub ourselves — not a bolted-on third-party tool. Yours, end to end.' },
    { icon: 'radio', title: 'Live by default', desc: 'Every call, booking and missed connection lands in real time — no setup, no spreadsheets.' },
    { icon: 'users', title: 'Multi-client ready', desc: 'Run one business or fifty. Switch clients from the sidebar; each gets its own workspace.' },
    { icon: 'line-chart', title: 'Proof you can see', desc: "Booking rate, call volume, tool usage and recent activity — the agent's work, measured." },
  ];
  return (
    <section className="am-section am-section--dark" id="dashboard" aria-labelledby="dash-title">
      <div className="am-wrap">
        <div className="am-dashtop">
          <div className="am-dashtop__text">
            <Reveal><Eyebrow ondark>Meet The Hub · built in-house</Eyebrow></Reveal>
            <Reveal delay={60}><h2 id="dash-title" className="am-section__title am-section__title--ondark">Every agent ships<br />with The Hub.</h2></Reveal>
            <Reveal delay={120}><p className="am-section__lead am-section__lead--ondark">The Hub is your owner console — one live screen to watch, control and manage every agent you run. Built in-house and tuned to exactly how AutomachAI agents work, it tracks calls, bookings and activity across all your clients in real time. Included with every agent.</p></Reveal>
          </div>
          <Reveal delay={140} className="am-dashtop__media"><AppPreviewVideo /></Reveal>
        </div>
        <div className="am-dashpoints">
          {points.map((p, i) => (
            <Reveal delay={i * 90} key={i}>
              <div className="am-dashpoint">
                <span className="am-dashpoint__ico"><Icon name={p.icon} size={20} stroke={2} /></span>
                <div>
                  <h4>{p.title}</h4>
                  <p>{p.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
