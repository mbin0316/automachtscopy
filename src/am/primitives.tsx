import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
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
  disabled?: boolean;
}
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary', children, iconStart, iconEnd, onClick, to, type = 'button', disabled = false,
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
  return <button className={cls} onClick={onClick} type={type} disabled={disabled}>{inner}</button>;
};

/* ---- Eyebrow ------------------------------------------------- */
export const Eyebrow: React.FC<{ children: React.ReactNode; ondark?: boolean }> = ({ children, ondark }) => (
  <div className={'am-eyebrow' + (ondark ? ' am-eyebrow--ondark' : '')}>{children}</div>
);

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
