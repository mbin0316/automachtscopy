/* ============================================================
   Automach UI Kit — Products & Contact pages
   ============================================================ */

// ---- Animated conversation mockup ----------------------------
function ConvoMock({ variant }) {
  const voice = [
    { who: "bot", t: "Good afternoon, Klinik Sentosa — how can I help?" },
    { who: "user", t: "I'd like to book a check-up for Friday." },
    { who: "bot", t: "Friday 3:40 PM is open. Shall I confirm?" },
    { who: "user", t: "Yes please." },
    { who: "bot", t: "Booked ✓ Confirmation sent by WhatsApp." },
  ];
  const chat = [
    { who: "user", t: "Hi, are you open this Saturday?" },
    { who: "bot", t: "Yes — 9 AM to 1 PM. Want me to reserve a slot?" },
    { who: "user", t: "10:30 works" },
    { who: "bot", t: "Done ✓ See you Saturday 10:30. I'll text a reminder." },
  ];
  const msgs = variant === "voice" ? voice : chat;
  const [shown, setShown] = React.useState(0);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        let i = 0;
        const id = setInterval(() => { i++; setShown(i); if (i >= msgs.length) clearInterval(id); }, 700);
      }
    }, { threshold: .4 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className={"am-convo am-convo--" + variant} ref={ref}>
      <div className="am-convo__bar">
        <Icon name={variant === "voice" ? "phone-call" : "message-circle"} size={16} stroke={2} />
        <span>{variant === "voice" ? "Live call · AI Receptionist" : "WhatsApp · AI Chat Agent"}</span>
        <span className="am-convo__live"><span className="am-convo__pulse" />Live</span>
      </div>
      <div className="am-convo__body">
        {msgs.slice(0, shown).map((m, i) => (
          <div className={"am-bubble am-bubble--" + m.who} key={i}>{m.t}</div>
        ))}
        {shown < msgs.length && <div className="am-bubble am-bubble--bot am-bubble--typing"><span /><span /><span /></div>}
      </div>
    </div>
  );
}

// ---- Detailed available-agent row ----------------------------
function AgentDetail({ a, flip, children }) {
  return (
    <div className={"am-detail" + (flip ? " am-detail--flip" : "")}>
      <div className="am-detail__text">
        <Badge status={a.status} />
        <div className="am-detail__meta">{a.num} · {a.type}</div>
        <h3 className="am-detail__title">{a.title}</h3>
        <p className="am-detail__desc">{a.desc}</p>
        <ul className="am-detail__list">
          {a.points.map((p, i) => (
            <li key={i}><Icon name="check" size={18} stroke={2.4} /><span>{p}</span></li>
          ))}
        </ul>
        <div className="am-detail__chips">{a.tags.map((t, i) => <span className="am-chip" key={i}>{t}</span>)}</div>
      </div>
      <div className="am-detail__visual">{children}</div>
    </div>
  );
}

// ---- PRODUCTS page -------------------------------------------
function ProductsPage({ setRoute }) {
  const receptionist = {
    ...window.AGENTS[0],
    points: [
      "Answers calls instantly — no hold time, no missed calls",
      "Books, reschedules and cancels appointments autonomously",
      "Real-time sync with Google Calendar and Outlook",
      "Sends confirmation SMS / WhatsApp to customers",
      "Bahasa Malaysia and English",
    ],
  };
  const chat = {
    ...window.AGENTS[1],
    points: [
      "Handles WhatsApp Business, web chat and SMS",
      "Books and manages appointments via text conversation",
      "Context-aware across multi-turn conversations",
      "Custom FAQ knowledge base for your business",
      "Full conversation history and analytics dashboard",
    ],
  };
  const inDev = window.AGENTS.slice(2);
  return (
    <main className="am-page">
      <section className="am-phero am-phero--split">
        <FogCanvas />
        <div className="am-wrap am-phero__grid">
          <div className="am-phero__text">
            <Reveal><Eyebrow ondark>The AI Agent Suite</Eyebrow></Reveal>
            <Reveal delay={70}><h1 className="am-phero__title">Meet your agents.</h1></Reveal>
            <Reveal delay={140}><p className="am-phero__sub">Autonomous agents that work around the clock. Start with one, scale to a suite — each one shipping with The Hub, our in-house owner console.</p></Reveal>
            <Reveal delay={200}>
              <div className="am-suitebar">
                <div className="am-suitebar__item"><span className="am-dot am-dot--ok" />2 agents live</div>
                <div className="am-suitebar__item"><span className="am-dot am-dot--soon" />2 in development</div>
                <div className="am-suitebar__item"><span className="am-dot am-dot--order" />2 build to order</div>
              </div>
            </Reveal>
          </div>
          <Reveal delay={160} className="am-phero__media"><AppPreviewVideo /></Reveal>
        </div>
      </section>

      <section className="am-section am-section--light">
        <div className="am-wrap">
          <Reveal><Eyebrow>Available now</Eyebrow></Reveal>
          <AgentDetail a={receptionist}><ConvoMock variant="voice" /></AgentDetail>
          <div className="am-detail-sep" />
          <AgentDetail a={chat} flip><ConvoMock variant="chat" /></AgentDetail>
        </div>
      </section>

      <section className="am-section am-section--dark">
        <div className="am-wrap">
          <Reveal><Eyebrow ondark>In development</Eyebrow></Reveal>
          <Reveal delay={60}><h2 className="am-section__title am-section__title--ondark">Coming to the suite.</h2></Reveal>
          <div className="am-grid">
            {inDev.map((a, i) => (
              <Reveal delay={(i % 3) * 80} key={i}><AgentCard {...a} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="am-section am-section--light">
        <div className="am-wrap am-custom">
          <div className="am-custom__icon"><Icon name="wand-sparkles" size={30} stroke={2} /></div>
          <Reveal><Eyebrow>Custom builds · always open</Eyebrow></Reveal>
          <Reveal delay={60}><h2 className="am-section__title">Don't see your workflow?<br />We'll build it.</h2></Reveal>
          <Reveal delay={120}><p className="am-section__lead am-section__lead--center">Bespoke AI agents scoped, designed and deployed around your unique process — from discovery and scoping through full deployment and maintenance.</p></Reveal>
          <Reveal delay={180}><Button variant="primary" iconEnd="arrow-right" onClick={() => setRoute("contact")}>Scope a custom agent</Button></Reveal>
        </div>
      </section>
      <CTABand setRoute={setRoute} />
    </main>
  );
}

// ---- CONTACT page --------------------------------------------
function ContactPage() {
  const [sent, setSent] = React.useState(false);
  return (
    <main className="am-page am-contact">
      <div className="am-wrap am-contact__grid">
        <div className="am-contact__left">
          <Eyebrow>Book a demo</Eyebrow>
          <h1 className="am-contact__title">Let's map what's<br />automatable.</h1>
          <p className="am-contact__lead">Tell us a little about your business. We'll come back with what an agent could take off your team's plate — no commitment.</p>
          <ul className="am-contact__info">
            <li><Icon name="mail" size={20} stroke={2} /><span>hello@automach.ai</span></li>
            <li><Icon name="map-pin" size={20} stroke={2} /><span>Kuala Lumpur, Malaysia</span></li>
            <li><Icon name="globe" size={20} stroke={2} /><span>Serving 🇲🇾 Malaysia · 🇸🇬 Singapore</span></li>
          </ul>
        </div>
        <div className="am-contact__right">
          {sent ? (
            <div className="am-form__done">
              <div className="am-form__donetick"><Icon name="check" size={30} stroke={2.6} /></div>
              <h3>Thanks — we're on it.</h3>
              <p>We'll be in touch within one business day to set up your demo.</p>
            </div>
          ) : (
            <form className="am-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <div className="am-form__row">
                <label>Name<input required placeholder="Your name" /></label>
                <label>Business<input required placeholder="Company name" /></label>
              </div>
              <label>Work email<input required type="email" placeholder="you@company.com" /></label>
              <label>What do you want to automate?
                <textarea rows="4" placeholder="Inbound calls, appointment booking, follow-ups…" />
              </label>
              <Button variant="primary" iconEnd="arrow-right">Request my demo</Button>
              <p className="am-form__fine">No commitment. We'll only use this to plan your demo.</p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

// ---- WHY US page ---------------------------------------------
function WhyPage({ setRoute }) {
  const reasons = [
    { n: "01", icon: "server", title: "Your data stays in your country",
      desc: "We host every client's data and systems on a private VPS in your own country — Malaysia for Malaysian businesses, Singapore for Singaporean ones. Your customers' information never leaves its home jurisdiction." },
    { n: "02", icon: "scale", title: "Compliant with local law",
      desc: "We build to your country's data-sharing and privacy regulations — including Malaysia's and Singapore's PDPA — so the way we collect, store and handle data keeps you covered from day one." },
    { n: "03", icon: "shield-check", title: "Strong guardrails on every agent",
      desc: "Each agent runs inside strict guardrails: scoped actions, approved knowledge and safe fallbacks. It stays on-script, asks when it's unsure, and never acts beyond what you've authorised." },
    { n: "04", icon: "heart-handshake", title: "Follows the UNESCO ethical AI framework",
      desc: "We build to UNESCO's Recommendation on the Ethics of Artificial Intelligence — grounded in transparency, fairness, accountability and human oversight at every step." },
  ];
  return (
    <main className="am-page">
      <section className="am-phero">
        <FogCanvas />
        <div className="am-wrap">
          <Reveal><Eyebrow ondark>Why Automach</Eyebrow></Reveal>
          <Reveal delay={70}><h1 className="am-phero__title">Automation<br />you can trust.</h1></Reveal>
          <Reveal delay={140}><p className="am-phero__sub">At AutomachAI, we believe the best AI works alongside people. Our solutions automate repetitive work, support better decision-making, and help our clients scale — without sacrificing trust, security, or human oversight.</p></Reveal>
        </div>
      </section>

      <section className="am-section am-section--light">
        <div className="am-wrap">
          <div className="am-why">
            {reasons.map((r, i) => (
              <Reveal delay={(i % 2) * 90} key={i}>
                <div className="am-whycard">
                  <div className="am-whycard__top">
                    <span className="am-whycard__ico"><Icon name={r.icon} size={26} stroke={2} /></span>
                    <span className="am-whycard__n">{r.n}</span>
                  </div>
                  <h3>{r.title}</h3>
                  <p>{r.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120}>
            <div className="am-whynote">
              <Icon name="map-pin" size={18} stroke={2} />
              <span>Currently hosting in 🇲🇾 Malaysia and 🇸🇬 Singapore — with more regions as we grow.</span>
            </div>
          </Reveal>
        </div>
      </section>
      <CTABand setRoute={setRoute} sub="Book a demo. We'll map what products fits your business requirements." />
    </main>
  );
}

Object.assign(window, { ProductsPage, ContactPage, WhyPage, ConvoMock, AgentDetail });
