import React from 'react';
import { TopographyBackground } from '@/components/animate-ui/backgrounds/topography';

const COLORS = {
  text: '#F4F0E8',
  gold: '#D6B36A',
  goldLight: '#E7C98A',
  blue: '#3b9eff',
  violet: '#a78bfa',
  emerald: '#34d399',
  amber: '#fbbf24',
  rose: '#fb7185',
};

export default function TopographyBackgroundDemo({
  lineColor = 'rgba(214, 179, 106, 0.65)',
  levels = 20,
  speed = 1.0,
  scale = 1.0,
  peak = 1.2,
  interactive = true,
}: {
  lineColor?: string;
  levels?: number;
  speed?: number;
  scale?: number;
  peak?: number;
  interactive?: boolean | string;
}) {
  return (
    <TopographyBackground
      lineColor={lineColor || 'rgba(214, 179, 106, 0.65)'}
      levels={Number(levels)}
      speed={Number(speed)}
      scale={Number(scale)}
      peak={Number(peak)}
      interactive={interactive === true || interactive === 'true'}
    />
  );
}
