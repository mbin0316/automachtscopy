import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';

/* ---- Button -------------------------------------------------- */
type ButtonVariant =
  | 'primary' | 'outline' | 'ghostdark' | 'oninvert' | 'ghostinvert';

interface ButtonProps {
  variant?: ButtonVariant;
  children: React.ReactNode;
  iconStart?: string;
  iconEnd?: string;
  onClick?: () => void;
  to?: string;
  type?: 'button' | 'submit';
}
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary', children, iconStart, iconEnd, onClick, to, type = 'button',
}) => {
  const cls = `am-btn am-btn--${variant}`;
  const inner = (
    <>
      {iconStart && <Icon name={iconStart} size={18} stroke={2.2} />}
      <span>{children}</span>
      {iconEnd && <Icon name={iconEnd} size={18} stroke={2.2} />}
    </>
  );
  if (to) return <Link className={cls} to={to} onClick={onClick}>{inner}</Link>;
  return <button className={cls} onClick={onClick} type={type}>{inner}</button>;
};

/* ---- Eyebrow ------------------------------------------------- */
export const Eyebrow: React.FC<{ children: React.ReactNode; ondark?: boolean }> = ({ children, ondark }) => (
  <div className={'am-eyebrow' + (ondark ? ' am-eyebrow--ondark' : '')}>{children}</div>
);

/* ---- Status badge -------------------------------------------- */
export type AgentStatus = 'available' | 'soon' | 'order';
export const STATUS: Record<AgentStatus, { label: string; bg: string; fg: string; dot: string }> = {
  available: { label: 'Available now', bg: '#E9F7EF', fg: '#137A41', dot: '#1E9E5A' },
  soon:      { label: 'Coming soon',   bg: '#FDEEE4', fg: '#C93D00', dot: '#F4500A' },
  order:     { label: 'Build to order', bg: '#EAF0FE', fg: '#1D4ED8', dot: '#2563EB' },
};
export const Badge: React.FC<{ status?: AgentStatus; children?: React.ReactNode }> = ({ status = 'available', children }) => {
  const s = STATUS[status] || STATUS.available;
  return (
    <span className="am-badge" style={{ background: s.bg, color: s.fg }}>
      <span className="am-badge__dot" style={{ background: s.dot }} />
      {children || s.label}
    </span>
  );
};

/* ---- Region flag pill ---------------------------------------- */
export const FlagPill: React.FC<{ flag: string; label: string; active?: boolean; onClick?: () => void }> = ({ flag, label, active, onClick }) => (
  <button className={'am-flag' + (active ? ' is-active' : '')} onClick={onClick}>
    <span className="am-flag__emoji">{flag}</span>
    <span>{label}</span>
  </button>
);

/* ---- Animated stat counter ----------------------------------- */
export const StatCounter: React.FC<{ value: number | string; suffix?: string; prefix?: string; label: string; run?: boolean }> = ({ value, suffix = '', prefix = '', label, run }) => {
  const [n, setN] = useState(0);
  const isNumeric = typeof value === 'number';
  useEffect(() => {
    if (!run || !isNumeric) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setN(value as number); return; }
    let raf = 0; let start = 0;
    const dur = 1300;
    const tick = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * (value as number)));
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
};

/* ---- Scroll reveal wrapper ----------------------------------- */
export const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, className = '', style = {} }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setShown(true); return; }
    let done = false;
    const reveal = () => { if (!done) { done = true; setShown(true); } };
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { reveal(); io.disconnect(); } },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    const t = setTimeout(reveal, 600);
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);
  return (
    <div
      ref={ref}
      className={'am-reveal ' + (shown ? 'is-in ' : '') + className}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
};

/* ---- Agent capability card ----------------------------------- */
export interface Agent {
  icon: string; num?: string; type?: string; title: string;
  desc: string; tags?: string[]; status?: AgentStatus;
  points?: string[];
}
export const AgentCard: React.FC<Agent> = ({ icon, num, type, title, desc, tags = [], status }) => (
  <div className="am-card">
    <div className="am-card__top">
      <div className="am-card__tile"><Icon name={icon} size={24} stroke={2} /></div>
      {status && <Badge status={status} />}
    </div>
    {(num || type) && <div className="am-card__meta">{num ? num + ' · ' : ''}{type}</div>}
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
