import React from 'react';

interface NocturnaStarProps {
  className?: string;
  spin?: boolean;
}

export const NocturnaStar: React.FC<NocturnaStarProps> = ({
  className = 'w-5 h-5',
  spin = true,
}) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`fill-current ${spin ? 'nc-star-spin' : ''} ${className}`}
  >
    <path d="M12 0l.8 11.2L24 12l-11.2.8L12 24l-.8-11.2L0 12l11.2-.8z" />
    <path d="M3.5 3.5l8.9 7.6 8.1-7.6-7.6 8.9 7.6 8.1-8.9-7.6-8.1 7.6 7.6-8.9z" />
  </svg>
);
