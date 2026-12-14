import React from 'react';
import TopographyBackgroundDemo from '@/components/animate-ui/backgrounds/TopographyBackgroundDemo';

export const WavyBackground: React.FC = () => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        background: '#090B0F',
      }}
      aria-hidden="true"
    >
      {/* 1. Interactive Animated Topography Elevation Contours matching UI theme */}
      <TopographyBackgroundDemo
        lineColor="rgba(214, 179, 106, 0.25)"
        levels={16}
        speed={0.9}
        scale={1.05}
        peak={1.15}
        interactive={true}
      />

      {/* 2. Ambient gradient glow backdrops */}
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          left: '10%',
          width: '80vw',
          height: '60vh',
          background: 'radial-gradient(ellipse at center, rgba(214, 179, 106, 0.05) 0%, rgba(16, 185, 129, 0.02) 40%, transparent 70%)',
          filter: 'blur(80px)',
          animation: 'wavy-glow 14s ease-in-out infinite alternate',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-10%',
          right: '5%',
          width: '70vw',
          height: '50vh',
          background: 'radial-gradient(ellipse at center, rgba(99, 102, 241, 0.04) 0%, rgba(214, 179, 106, 0.03) 50%, transparent 70%)',
          filter: 'blur(90px)',
          animation: 'wavy-glow 18s ease-in-out infinite alternate-reverse',
          pointerEvents: 'none',
        }}
      />

      {/* 3. Subtle ambient harmonic wave accents */}
      <svg
        viewBox="0 0 1440 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.35,
          pointerEvents: 'none',
        }}
      >
        <path
          className="wave-stroke-1"
          d="M0,320 C320,180 520,440 840,280 C1160,120 1320,380 1440,260"
          stroke="rgba(214, 179, 106, 0.2)"
          strokeWidth="1.2"
          fill="none"
        />
        <path
          className="wave-stroke-2"
          d="M0,480 C280,360 480,560 760,420 C1040,280 1260,500 1440,380"
          stroke="rgba(16, 185, 129, 0.15)"
          strokeWidth="1"
          strokeDasharray="4 6"
          fill="none"
        />
      </svg>
    </div>
  );
};
