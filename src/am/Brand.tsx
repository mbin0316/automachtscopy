import React from 'react';

interface BrandProps {
  inverse?: boolean;
  markOnly?: boolean;
  className?: string;
}

export const Brand: React.FC<BrandProps> = ({ inverse = false, markOnly = false, className = '' }) => (
  <span className={`fo-brand ${inverse ? 'fo-brand--inverse' : ''} ${className}`}>
    <span className="fo-mark" aria-hidden="true">
      <span className="fo-mark__bar fo-mark__bar--red" />
      <span className="fo-mark__bar fo-mark__bar--ink" />
      <span className="fo-mark__bar fo-mark__bar--steel" />
    </span>
    {!markOnly && <span className="fo-brand__word">FoundryOps</span>}
  </span>
);
