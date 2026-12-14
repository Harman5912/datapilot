import React, { useState, useRef, useEffect } from 'react';
import { NodeProps } from '@xyflow/react';
import { MessageCircle, Send, Sparkles, ThumbsUp, User } from 'lucide-react';
import { WorkspaceWindow } from '../WorkspaceWindow';
import { useDataPilot } from '../../context/DataPilotContext';

interface Message { id: string; role: 'user' | 'ai'; text: string; }

export function AIAssistantWindowNode({ data }: { data: any }) {
  const { activeReport, workbook } = useDataPilot();
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'ai', text: "Hello! I'm your DataPilot AI assistant. Upload your data and run an analysis, then ask me anything about your dataset — patterns, trends, recommendations, or explanations." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (activeReport) {
      fetch('/api/agent/suggest-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report: activeReport }),
      })
        .then(r => r.json())
        .then(d => { if (d.success) setSuggestions(d.questions?.slice(0, 4) || []); })
        .catch(() => {});
    }
  }, [activeReport?.id]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setInput('');
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/agent/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: text,
          report: activeReport,
          profile: workbook?.sheets[workbook.activeSheetName]?.profile,
          records: workbook?.sheets[workbook.activeSheetName]?.records?.slice(0, 50),
        }),
      });
      const d = await res.json();
      const answer = d.success ? d.answer : 'I could not generate an answer right now. Please check your API key configuration.';
      setMessages(prev => [...prev, { id: Date.now().toString() + 'a', role: 'ai', text: answer }]);
    } catch {
      setMessages(prev => [...prev, { id: Date.now().toString() + 'e', role: 'ai', text: 'Connection error. Please check the server is running.' }]);
    }
    setLoading(false);
  };

  return (
    <WorkspaceWindow
      windowId="aiAssistant"
      title="AI Assistant"
      icon={<Sparkles size={13} />}
      accentColor="#6366F1"
      minimized={data.minimized}
      onMinimize={data.onMinimize}
      onClose={data.onClose}
      onFocus={data.onFocus}
      defaultWidth={480}
      defaultHeight={500}
    >
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        {/* Messages */}
        <div style={{ flex: 1, overflow: 'auto', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 10 }} className="nodrag">
          {messages.map(m => (
            <div key={m.id} style={{ display: 'flex', gap: 8, flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{
                width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                background: m.role === 'ai' ? 'rgba(139,92,246,0.3)' : 'rgba(214,179,106,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {m.role === 'ai' ? <Sparkles size={12} color="#8B5CF6" /> : <User size={12} color="#D6B36A" />}
              </div>
              <div style={{
                maxWidth: '80%', padding: '8px 12px', borderRadius: 10,
                background: m.role === 'user' ? 'rgba(214,179,106,0.1)' : '#0E1318',
                border: `1px solid ${m.role === 'user' ? 'rgba(214,179,106,0.2)' : 'rgba(255,255,255,0.05)'}`,
                fontSize: 12, color: '#F4F0E8', lineHeight: 1.6,
              }}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={12} color="#8B5CF6" />
              </div>
              <div style={{ padding: '8px 12px', background: '#0E1318', borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: 4, alignItems: 'center' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: '#8B5CF6', animation: `bounce 1.4s ${i * 0.2}s ease-in-out infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested questions */}
        {suggestions.length > 0 && messages.length <= 1 && (
          <div style={{ padding: '0 12px 8px', display: 'flex', flexWrap: 'wrap', gap: 4, flexShrink: 0 }}>
            {suggestions.map((s, i) => (
              <button className="nodrag" key={i} onClick={() => sendMessage(s)} style={{
                padding: '4px 8px', background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)',
                borderRadius: 12, fontSize: 10, color: '#8B5CF6', cursor: 'pointer',
              }}>{s}</button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="nodrag" style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: 6, flexShrink: 0 }}>
          <input
            className="nodrag"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder="Ask anything about your data..."
            style={{
              flex: 1, background: '#0B0D10', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8, padding: '8px 10px', color: '#F4F0E8', fontSize: 12,
              outline: 'none',
            }}
          />
          <button className="nodrag" onClick={() => sendMessage(input)} disabled={loading} style={{
            width: 36, height: 36, background: 'rgba(139,92,246,0.8)', border: 'none',
            borderRadius: 8, cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Send size={14} color="white" />
          </button>
        </div>
      </div>
    </WorkspaceWindow>
  );
}
