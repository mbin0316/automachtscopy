/* ============================================================
   Automach UI Kit — shared components & primitives
   Exported to window for use across babel script files.
   ============================================================ */

// ---- Lucide icon wrapper -------------------------------------
function Icon({ name, size = 20, stroke = 2, color, style, className }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const host = ref.current;
    if (!host || !window.lucide) return;
    host.innerHTML = "";
    const el = document.createElement("i");
    el.setAttribute("data-lucide", name);
    host.appendChild(el);
    window.lucide.createIcons({ attrs: { "stroke-width": stroke }, icons: window.lucide.icons });
  }, [name, stroke]);
  return (
    <span
      ref={ref}
      className={"am-ico " + (className || "")}
      style={{ display: "inline-flex", width: size, height: size, color, ...style }}
    />
  );
}

// ---- Button --------------------------------------------------
function Button({ variant = "primary", children, iconEnd, iconStart, onClick, as = "button", href, dark }) {
  const cls = `am-btn am-btn--${variant}` + (dark ? " am-btn--ondark" : "");
  const inner = (
    <>
      {iconStart && <Icon name={iconStart} size={18} stroke={2.2} />}
      <span>{children}</span>
      {iconEnd && <Icon name={iconEnd} size={18} stroke={2.2} />}
    </>
  );
  if (as === "a") return <a className={cls} href={href || "#"} onClick={onClick}>{inner}</a>;
  return <button className={cls} onClick={onClick}>{inner}</button>;
}

// ---- Eyebrow -------------------------------------------------
function Eyebrow({ children, ondark }) {
  return <div className={"am-eyebrow" + (ondark ? " am-eyebrow--ondark" : "")}>{children}</div>;
}

// ---- Status badge --------------------------------------------
const STATUS = {
  available: { label: "Available now", bg: "#E9F7EF", fg: "#137A41", dot: "#1E9E5A" },
  soon:      { label: "Coming soon",   bg: "#FDEEE4", fg: "#C93D00", dot: "#F4500A" },
  order:     { label: "Build to order",bg: "#EAF0FE", fg: "#1D4ED8", dot: "#2563EB" },
};
function Badge({ status = "available", children }) {
  const s = STATUS[status] || STATUS.available;
  return (
    <span className="am-badge" style={{ background: s.bg, color: s.fg }}>
      <span className="am-badge__dot" style={{ background: s.dot }} />
      {children || s.label}
    </span>
  );
}

// ---- Region flag pill ----------------------------------------
function FlagPill({ flag, label, active, onClick }) {
  return (
    <button className={"am-flag" + (active ? " is-active" : "")} onClick={onClick}>
      <span className="am-flag__emoji">{flag}</span>
      <span>{label}</span>
    </button>
  );
}

// ---- Animated stat counter -----------------------------------
function StatCounter({ value, suffix = "", prefix = "", label, run }) {
  const [n, setN] = React.useState(0);
  const isNumeric = typeof value === "number";
  React.useEffect(() => {
    if (!run || !isNumeric) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setN(value); return; }
    let raf, start;
    const dur = 1300;
    const tick = (t) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value, isNumeric]);
  return (
    <div className="am-stat">
      <div className="am-stat__num">{prefix}{isNumeric ? n : value}{suffix}</div>
      <div className="am-stat__label">{label}</div>
    </div>
  );
}

// ---- Scroll reveal wrapper -----------------------------------
function Reveal({ children, delay = 0, as: Tag = "div", className = "", style = {} }) {
  const ref = React.useRef(null);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setShown(true); return; }
    let done = false;
    const reveal = () => { if (!done) { done = true; setShown(true); } };
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { reveal(); io.disconnect(); } },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    // Fallback: if the observer never fires (offscreen iframe, etc.), reveal anyway.
    const t = setTimeout(reveal, 600);
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);
  return (
    <Tag
      ref={ref}
      className={"am-reveal " + (shown ? "is-in " : "") + className}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </Tag>
  );
}

// ---- Agent capability card -----------------------------------
function AgentCard({ icon, num, type, title, desc, tags = [], status, big }) {
  return (
    <div className={"am-card" + (big ? " am-card--big" : "")}>
      <div className="am-card__top">
        <div className="am-card__tile"><Icon name={icon} size={24} stroke={2} /></div>
        {status && <Badge status={status} />}
      </div>
      {(num || type) && <div className="am-card__meta">{num ? num + " · " : ""}{type}</div>}
      <h3 className="am-card__title">{title}</h3>
      <p className="am-card__desc">{desc}</p>
      {tags.length > 0 && (
        <div className="am-card__chips">
          {tags.map((t, i) => <span className="am-chip" key={i}>{t}</span>)}
        </div>
      )}
      <span className="am-card__arrow"><Icon name="arrow-up-right" size={18} stroke={2.2} /></span>
    </div>
  );
}

// ---- Navbar --------------------------------------------------
function Navbar({ route, setRoute }) {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const links = [["home", "Home"], ["products", "Products"], ["why", "Why Us"], ["contact", "Contact"]];
  const go = (r) => { setRoute(r); setOpen(false); };
  // Pages with a dark hero allow a transparent nav at the top; light-top pages force solid.
  const solid = scrolled || open || route === "contact";
  return (
    <header className={"am-nav" + (solid ? " is-scrolled" : "")}>
      <div className="am-nav__inner">
        <a className="am-nav__brand" onClick={() => go("home")}>
          <img src="../../assets/automach-logo-white.png" alt="Automach" className="am-nav__word am-nav__word--light" />
          <img src="../../assets/automach-logo-transparent.png" alt="Automach" className="am-nav__word am-nav__word--dark" />
        </a>
        <nav className="am-nav__links">
          {links.map(([r, l]) => (
            <a key={r} className={"am-nav__link" + (route === r ? " is-active" : "")} onClick={() => go(r)}>{l}</a>
          ))}
        </nav>
        <div className="am-nav__cta">
          <Button variant="primary" iconEnd="arrow-right" onClick={() => go("contact")}>Book a demo</Button>
        </div>
        <button className="am-nav__burger" onClick={() => setOpen(o => !o)} aria-label="Menu">
          <Icon name={open ? "x" : "menu"} size={24} stroke={2.2} />
        </button>
      </div>
      {open && (
        <div className="am-nav__mobile">
          {links.map(([r, l]) => (
            <a key={r} className={"am-nav__mlink" + (route === r ? " is-active" : "")} onClick={() => go(r)}>{l}</a>
          ))}
          <Button variant="primary" iconEnd="arrow-right" onClick={() => go("contact")}>Book a demo</Button>
        </div>
      )}
    </header>
  );
}

// ---- Footer --------------------------------------------------
function Footer({ setRoute }) {
  return (
    <footer className="am-footer">
      <div className="am-footer__inner">
        <div className="am-footer__brand">
          <img src="../../assets/automach-logo-white.png" alt="Automach" className="am-footer__logo" />
          <p className="am-footer__tag">Autonomous AI agents that handle the busy work — so your team does what only humans can.</p>
          <div className="am-footer__region"><span>🇲🇾 Malaysia</span><span>🇸🇬 Singapore</span></div>
        </div>
        <div className="am-footer__cols">
          <div className="am-footer__col">
            <h5>Product</h5>
            <a onClick={() => setRoute("products")}>AI Receptionist</a>
            <a onClick={() => setRoute("products")}>AI Chat Agent</a>
            <a onClick={() => setRoute("products")}>Custom builds</a>
          </div>
          <div className="am-footer__col">
            <h5>Company</h5>
            <a onClick={() => setRoute("home")}>What we do</a>
            <a onClick={() => setRoute("why")}>Why Automach</a>
            <a onClick={() => setRoute("home")}>How it works</a>
            <a onClick={() => setRoute("contact")}>Contact</a>
          </div>
          <div className="am-footer__col">
            <h5>Get started</h5>
            <a onClick={() => setRoute("contact")}>Book a demo</a>
            <a onClick={() => setRoute("contact")}>Talk to us</a>
          </div>
        </div>
      </div>
      <div className="am-footer__base">
        <span>© Automach — AI automation for businesses. Built in Malaysia.</span>
        <span className="am-footer__base-links"><a>Privacy</a><a>Terms</a></span>
      </div>
    </footer>
  );
}

Object.assign(window, {
  Icon, Button, Eyebrow, Badge, FlagPill, StatCounter, Reveal, AgentCard, Navbar, Footer, STATUS,
});
