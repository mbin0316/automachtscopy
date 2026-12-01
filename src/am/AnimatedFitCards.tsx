import React, { useEffect, useRef } from 'react';
import { animate, hover, type AnimationPlaybackControlsWithThen, type AnimationSequence } from 'motion';
import { Icon } from './Icon';
import { Reveal } from './primitives';

const FIT_CARDS = [
  {
    icon: 'rocket',
    title: 'New product',
    text: 'Take an idea from opportunity and prototype through production launch.',
    edge: 'top',
    origin: 'left',
    axis: 'x',
    shiftX: 0,
    shiftY: 8,
  },
  {
    icon: 'layers-3',
    title: 'Existing platform',
    text: 'Add capabilities, improve performance, or modernise what is already working.',
    edge: 'bottom',
    origin: 'right',
    axis: 'x',
    shiftX: 0,
    shiftY: -8,
  },
  {
    icon: 'braces',
    title: 'Technical foundation',
    text: 'Create the APIs, cloud infrastructure, and integrations your operations need.',
    edge: 'top',
    origin: 'right',
    axis: 'x',
    shiftX: 0,
    shiftY: 8,
  },
] as const;

const ENTER_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EXIT_EASE: [number, number, number, number] = [0.7, 0, 0.84, 0];

export const AnimatedFitCards: React.FC = () => {
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = cardsRef.current;
    if (!root) return;

    const cards = Array.from(root.querySelectorAll<HTMLElement>('.fo-fit-card'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const activeAnimations = new Map<HTMLElement, AnimationPlaybackControlsWithThen>();
    const state = new Map<HTMLElement, { focused: boolean; hovered: boolean }>();

    const setCardActive = (card: HTMLElement, active: boolean) => {
      const accent = card.querySelector<HTMLElement>('.fo-fit-card__accent');
      const content = card.querySelector<HTMLElement>('.fo-fit-card__content');
      if (!accent || !content) return;

      const axis = card.dataset.axis;
      const duration = reducedMotion ? 0 : active ? 0.5 : 0.3;
      const ease = active ? ENTER_EASE : EXIT_EASE;
      const accentKeyframes = axis === 'x'
        ? { scaleX: active ? 1 : 0 }
        : { scaleY: active ? 1 : 0 };
      const contentKeyframes = active
        ? {
            x: Number(card.dataset.shiftX ?? 0),
            y: Number(card.dataset.shiftY ?? 0),
          }
        : { x: 0, y: 0 };
      const sequence: AnimationSequence = [
        [accent, accentKeyframes, { duration, ease }],
        [content, contentKeyframes, { duration, ease, at: '<' }],
      ];

      activeAnimations.get(card)?.stop();
      activeAnimations.set(card, animate(sequence));
    };

    cards.forEach((card) => state.set(card, { focused: false, hovered: false }));

    const stopHover = hover(cards, (element) => {
      const card = element as HTMLElement;
      const cardState = state.get(card);
      if (!cardState) return;

      cardState.hovered = true;
      setCardActive(card, true);

      return () => {
        cardState.hovered = false;
        if (!cardState.focused) setCardActive(card, false);
      };
    });

    const focusHandlers = cards.map((card) => {
      const onFocus = () => {
        const cardState = state.get(card);
        if (!cardState) return;
        cardState.focused = true;
        setCardActive(card, true);
      };
      const onBlur = () => {
        const cardState = state.get(card);
        if (!cardState) return;
        cardState.focused = false;
        if (!cardState.hovered) setCardActive(card, false);
      };

      card.addEventListener('focus', onFocus);
      card.addEventListener('blur', onBlur);
      return () => {
        card.removeEventListener('focus', onFocus);
        card.removeEventListener('blur', onBlur);
      };
    });

    return () => {
      stopHover();
      focusHandlers.forEach((removeHandlers) => removeHandlers());
      activeAnimations.forEach((animation) => animation.stop());
    };
  }, []);

  return (
    <div className="fo-fit__cards" ref={cardsRef}>
      {FIT_CARDS.map(({ icon, title, text, edge, origin, axis, shiftX, shiftY }, index) => (
        <Reveal delay={index * 60} key={title}>
          <article
            className="fo-fit-card"
            data-axis={axis}
            data-shift-x={shiftX}
            data-shift-y={shiftY}
            tabIndex={0}
          >
            <span
              className={`fo-fit-card__accent fo-fit-card__accent--${edge} fo-fit-card__accent--origin-${origin}`}
              aria-hidden="true"
            />
            <div className="fo-fit-card__content">
              <Icon name={icon} size={24} />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
};
