/* ============================================================
   Automach UI Kit — page sections & routes
   ============================================================ */
const { useState, useEffect, useRef } = React;

// ---- typewriter hook -----------------------------------------
function useTypewriter(words, { type = 70, pause = 1400, del = 40 } = {}) {
  const [txt, setTxt] = useState("");
  const [i, setI] = useState(0);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setTxt(words[0]); return; }
    const word = words[i % words.length];
    let t;
    if (!deleting && txt === word) t = setTimeout(() => setDeleting(true), pause);
    else if (deleting && txt === "") { setDeleting(false); setI(v => v + 1); }
    else t = setTimeout(() => {
      setTxt(word.substring(0, txt.length + (deleting ? -1 : 1)));
    }, deleting ? del : type);
    return () => clearTimeout(t);
  }, [txt, deleting, i, words, type, pause, del]);
  return txt;
}

// ---- Animated fog backdrop (lightweight canvas) --------------
function FogCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = c.getContext("2d");
    let raf, t = 0, w, h;
    const blobs = [
      { x: .25, y: .35, r: .42, col: "244,80,10" },
      { x: .72, y: .55, r: .50, col: "251,139,30" },
      { x: .55, y: .22, r: .34, col: "201,61,0" },
      { x: .85, y: .82, r: .38, col: "244,80,10" },
    ];
    const resize = () => { w = c.width = c.offsetWidth; h = c.height = c.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      blobs.forEach((b, k) => {
        const dx = Math.sin(t * .0004 + k * 1.7) * .07;
        const dy = Math.cos(t * .0005 + k * 2.1) * .06;
        const cx = (b.x + dx) * w, cy = (b.y + dy) * h, rad = b.r * Math.max(w, h);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, `rgba(${b.col},0.40)`);
        g.addColorStop(.5, `rgba(${b.col},0.12)`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";
      t += 16;
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="am-fog" aria-hidden="true" />;
}

// ---- Workflow flow chip diagram ------------------------------
function FlowDiagram() {
  const nodes = [
    { icon: "phone-incoming", label: "Call in" },
    { icon: "brain", label: "Understand" },
    { icon: "calendar-check", label: "Book" },
    { icon: "message-circle", label: "Confirm" },
  ];
  return (
    <div className="am-flow">
      {nodes.map((n, i) => (
        <React.Fragment key={i}>
          <div className="am-flow__node" style={{ animationDelay: `${i * 0.4}s` }}>
            <Icon name={n.icon} size={20} stroke={2} />
            <span>{n.label}</span>
          </div>
          {i < nodes.length - 1 && <div className="am-flow__link"><Icon name="chevron-right" size={16} stroke={2.5} /></div>}
        </React.Fragment>
      ))}
    </div>
  );
}

// ---- HERO ----------------------------------------------------
function Hero({ setRoute }) {
  const tw = useTypewriter(["the busy work.", "every inbound call.", "appointment booking.", "the follow-ups."]);
  const [run, setRun] = useState(false);
  const [region, setRegion] = useState("MY");
  const statRef = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setRun(true), { threshold: .4 });
    if (statRef.current) io.observe(statRef.current);
    return () => io.disconnect();
  }, []);
  return (
    <section className="am-hero">
      <FogCanvas />
      <div className="am-hero__inner">
        <Reveal><Eyebrow ondark>AI Automation · Malaysia / Singapore</Eyebrow></Reveal>
        <Reveal delay={80}>
          <h1 className="am-hero__title">We automate</h1>
          <div className="am-hero__twline"><span className="am-hero__tw">{tw}</span><span className="am-hero__caret" /></div>
        </Reveal>
        <Reveal delay={160}>
          <p className="am-hero__sub">
            Automach builds and deploys autonomous AI agents that handle the repetitive work inside your business — so your team does what only humans can.
          </p>
        </Reveal>
        <Reveal delay={240}>
          <div className="am-hero__actions">
            <Button variant="primary" iconEnd="arrow-right" onClick={() => setRoute("contact")}>Book a demo</Button>
            <Button variant="ghostdark" iconEnd="arrow-up-right" onClick={() => setRoute("products")}>See the agents</Button>
          </div>
        </Reveal>
        <Reveal delay={300}>
          <div className="am-hero__flags">
            <span className="am-hero__servelabel">Now serving</span>
            <FlagPill flag="🇲🇾" label="Malaysia" active={region === "MY"} onClick={() => setRegion("MY")} />
            <FlagPill flag="🇸🇬" label="Singapore" active={region === "SG"} onClick={() => setRegion("SG")} />
          </div>
        </Reveal>
        <Reveal delay={120}><div className="am-hero__diagram"><FlowDiagram /></div></Reveal>
        <div className="am-hero__stats" ref={statRef}>
          <StatCounter value="24/7" label="Autonomous operation" run={run} />
          <StatCounter value={90} suffix="%" label="Manual-task reduction" run={run} />
          <StatCounter value="SME" label="Built & priced for" run={run} />
          <StatCounter value="MY" label="Based in Malaysia" run={run} />
        </div>
      </div>
    </section>
  );
}

// ---- WHAT WE DO ----------------------------------------------
function WhatWeDo() {
  const pillars = [
    { icon: "scan-search", title: "We map your workflow", desc: "Discovery first — we learn your processes, tools and pain points before a line is built." },
    { icon: "bot", title: "We build the agent", desc: "Custom agent logic, integrations and edge cases — tailored to your business, not off-the-shelf." },
    { icon: "trending-up", title: "It improves over time", desc: "We launch, monitor performance and iterate. The agent gets sharper the longer it runs." },
  ];
  const [active, setActive] = useState(0);
  return (
    <section className="am-section am-section--light" id="what-we-do">
      <div className="am-wrap">
        <Reveal><Eyebrow>What we do</Eyebrow></Reveal>
        <Reveal delay={60}>
          <h2 className="am-section__title">Custom AI agents,<br />built around your business.</h2>
        </Reveal>
        <Reveal delay={120}>
          <p className="am-section__lead">Not software you configure. Agents we design and deploy for the exact, repetitive work eating your team's day — and you start with one, then scale to a suite.</p>
        </Reveal>
        <div className="am-pillars">
          {pillars.map((p, i) => (
            <Reveal delay={i * 90} key={i}>
              <button className={"am-pillar" + (active === i ? " is-active" : "")} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                <div className="am-pillar__icon"><Icon name={p.icon} size={26} stroke={2} /></div>
                <h4>{p.title}</h4>
                <p>{p.desc}</p>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- WHAT WE CAN BUILD (capability grid) ---------------------
const AGENTS = [
  { icon: "phone-call", num: "01", type: "Voice AI Agent", title: "AI Receptionist", status: "available",
    desc: "Answers every inbound call, understands intent and manages the calendar — 24/7, multilingual.",
    tags: ["Voice AI", "24/7 Uptime", "Calendar Sync", "Multilingual"] },
  { icon: "messages-square", num: "02", type: "Text AI Agent", title: "AI Chat Agent", status: "available",
    desc: "WhatsApp Business, web chat and SMS. Books appointments, answers FAQs and follows up on every channel.",
    tags: ["WhatsApp", "Web Chat", "Context-Aware", "Analytics"] },
  { icon: "contact", num: "03", type: "Pipeline Agent", title: "AI CRM Assistant", status: "soon",
    desc: "Broadcast messages to your customers and connect your CRM for full customer context in every conversation — plus auto-updated records and follow-ups.",
    tags: ["Broadcasts", "CRM Sync", "Full Context", "Follow-ups"] },
  { icon: "file-text", num: "04", type: "Document Agent", title: "Document Automation", status: "soon",
    desc: "Extracts, classifies and routes invoices, contracts and forms — completely hands-free.",
    tags: ["OCR", "Classify", "Route"] },
  { icon: "workflow", num: "05", type: "Orchestration", title: "Workflow Orchestrator", status: "order",
    desc: "Coordinates actions across systems end-to-end: triggers, conditions, approvals and notifications.",
    tags: ["Triggers", "Approvals", "Multi-system"] },
  { icon: "wand-sparkles", num: "06", type: "Bespoke", title: "Custom Builds", status: "order",
    desc: "Scoped, designed and deployed around your unique workflow — discovery to full deployment & maintenance.",
    tags: ["Scoping", "Tailored", "Maintained"] },
];
function Capabilities({ setRoute }) {
  return (
    <section className="am-section am-section--dark" id="build">
      <div className="am-wrap">
        <Reveal><Eyebrow ondark>What we can build</Eyebrow></Reveal>
        <Reveal delay={60}><h2 className="am-section__title am-section__title--ondark">An agent for every<br />repetitive job.</h2></Reveal>
        <div className="am-grid">
          {AGENTS.map((a, i) => (
            <Reveal delay={(i % 3) * 80} key={i}>
              <div onClick={() => setRoute("products")}><AgentCard {...a} /></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- HOW IT WORKS --------------------------------------------
const STEPS = [
  { n: "01", t: "Discovery call", d: "We understand your workflow, pain points and what you want to automate. No commitment." },
  { n: "02", t: "Agent design", d: "We map the agent logic, integrations and edge cases specific to your business." },
  { n: "03", t: "Build & test", d: "Built, trained on your data and thoroughly tested before it ever touches production." },
  { n: "04", t: "Deploy & support", d: "We launch, monitor performance and iterate — the agent improves over time." },
];
function HowItWorks() {
  return (
    <section className="am-section am-section--light" id="how">
      <div className="am-wrap">
        <Reveal><Eyebrow>How it works · custom &amp; bespoke builds</Eyebrow></Reveal>
        <Reveal delay={60}><h2 className="am-section__title">From call to live agent<br />in four steps.</h2></Reveal>
        <Reveal delay={100}><p className="am-section__lead">For custom and bespoke systems built around your unique workflow — scoped, designed and deployed end-to-end.</p></Reveal>
        <div className="am-steps">
          {STEPS.map((s, i) => (
            <Reveal delay={i * 90} key={i}>
              <div className="am-step">
                <div className="am-step__n">{s.n}</div>
                <h4>{s.t}</h4>
                <p>{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- FAQ accordion -------------------------------------------
const FAQS = [
  { q: "How long until an agent is live?", a: "Most first agents go from discovery to deployment in 2–4 weeks, depending on the integrations and how many edge cases we map together." },
  { q: "Do you integrate with the tools we already use?", a: "Yes — Google Calendar, Outlook, WhatsApp Business, N8N, Airtable and most common SME stacks. If it has an API, we can usually connect it." },
  { q: "Which languages are supported?", a: "Our voice and chat agents handle Bahasa Malaysia and English out of the box, and we can train additional languages on request." },
  { q: "What does it cost?", a: "Pricing is built for SMEs and scoped per agent on your discovery call — you start with a single agent and scale to a suite as you grow." },
  { q: "What happens after launch?", a: "We monitor performance, handle maintenance and iterate. The agent improves over time as it sees more of your real conversations." },
];
function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section className="am-section am-section--light" id="faq">
      <div className="am-wrap am-wrap--narrow">
        <Reveal><Eyebrow>FAQ</Eyebrow></Reveal>
        <Reveal delay={60}><h2 className="am-section__title">Questions, answered.</h2></Reveal>
        <div className="am-faq">
          {FAQS.map((f, i) => (
            <Reveal delay={i * 50} key={i}>
              <div className={"am-faq__item" + (open === i ? " is-open" : "")}>
                <button className="am-faq__q" onClick={() => setOpen(open === i ? -1 : i)}>
                  <span>{f.q}</span>
                  <Icon name="plus" size={20} stroke={2.2} className="am-faq__plus" />
                </button>
                <div className="am-faq__a"><p>{f.a}</p></div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- CTA band ------------------------------------------------
function CTABand({ setRoute, sub }) {
  return (
    <section className="am-cta">
      <div className="am-wrap am-cta__inner">
        <Reveal>
          <h2 className="am-cta__title">Ready to give your<br />team their time back?</h2>
        </Reveal>
        <Reveal delay={100}>
          <p className="am-cta__sub">{sub || "Book a demo. We'll map what's automatable in your business — no commitment."}</p>
        </Reveal>
        <Reveal delay={180}>
          <div className="am-cta__actions">
            <Button variant="oninvert" iconEnd="arrow-right" onClick={() => setRoute("contact")}>Book a demo</Button>
            <Button variant="ghostinvert" onClick={() => setRoute("products")}>See the agents</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

Object.assign(window, {
  Hero, WhatWeDo, Capabilities, HowItWorks, FAQ, CTABand, AGENTS, useTypewriter, FlowDiagram,
});
