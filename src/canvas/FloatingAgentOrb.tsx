import React from 'react';
import { Cpu, Zap } from 'lucide-react';
import { AgentStage } from '../types/agent';

interface FloatingAgentOrbProps {
  isActive: boolean;
  stage: AgentStage;
  onOpen: () => void;
}

export const FloatingAgentOrb: React.FC<FloatingAgentOrbProps> = ({ isActive, stage, onOpen }) => {
  const isComplete = stage === 'completed';
  const isFailed = stage === 'failed';

  const orbColor = isActive ? '#D6B36A' : isComplete ? '#10B981' : isFailed ? '#EF4444' : '#D6B36A';

  return (
    <button
      onClick={onOpen}
      title="Open AI Assistant"
      style={{
        position: 'fixed',
        bottom: 60,
        right: 20,
        width: 52,
        height: 52,
        borderRadius: '50%',
        background: `radial-gradient(circle at 35% 35%, ${orbColor}44, ${orbColor}11)`,
        border: `1.5px solid ${orbColor}66`,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 0 20px ${orbColor}33, 0 8px 24px rgba(0,0,0,0.4)`,
        zIndex: 9998,
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'scale(1.1)';
        e.currentTarget.style.boxShadow = `0 0 32px ${orbColor}66, 0 12px 32px rgba(0,0,0,0.5)`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = `0 0 20px ${orbColor}33, 0 8px 24px rgba(0,0,0,0.4)`;
      }}
    >
      {/* Orbital rings */}
      <div style={{
        position: 'absolute', inset: -6, borderRadius: '50%',
        border: `1px solid ${orbColor}33`,
        animation: isActive ? 'orbit1 3s linear infinite' : 'none',
      }} />
      <div style={{
        position: 'absolute', inset: -12, borderRadius: '50%',
        border: `1px solid ${orbColor}1a`,
        animation: isActive ? 'orbit2 5s linear infinite reverse' : 'none',
      }} />

      <Cpu size={18} color={orbColor} />

      {/* Status dot */}
      {isActive && (
        <span style={{
          position: 'absolute', top: 2, right: 2,
          width: 10, height: 10, borderRadius: '50%',
          background: '#D6B36A',
          border: '2px solid #090B0F',
          animation: 'ping 1.5s ease-in-out infinite',
        }} />
      )}
    </button>
  );
};
