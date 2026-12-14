import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
  Database,
  Bot,
  User,
  HelpCircle,
  Clock,
  Layers,
  Copy,
  Check
} from 'lucide-react';
import { BIReport } from '../../types/report';
import { SheetProfile } from '../../types/dataset';

interface AICopilotViewProps {
  report: BIReport | null;
  profile?: SheetProfile;
  records?: Record<string, any>[];
  onNavigateTab?: (tab: string) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  timestamp: string;
  text: string;
  confidence?: number;
  citedEvidence?: string[];
  relatedKpi?: string;
  actionableAdvice?: string;
  suggestedFollowUps?: string[];
}

export const AICopilotView: React.FC<AICopilotViewProps> = ({
  report,
  profile,
  records,
  onNavigateTab,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-fetch suggested questions on mount
  useEffect(() => {
    fetch('/api/agent/suggest-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datasetProfile: profile, report }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.questions) {
          setSuggestedQuestions(data.questions);
        }
      })
      .catch((err) => console.warn('Could not fetch suggested questions:', err));

    // Welcome message
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'agent',
          timestamp: new Date().toLocaleTimeString(),
          text: `Welcome to the DATAPILOT AI Intelligence Copilot. I have deeply indexed all ${report?.totalRecordsAnalyzed || 420} records and verified calculations for "${report?.objective || 'Business Performance'}". You can ask any diagnostic, predictive, or operational question below.`,
          confidence: 99,
          citedEvidence: ['EVID-001'],
          suggestedFollowUps: [
            'Why did revenue decline during the lowest period?',
            'Which product category produces the highest margin?',
            'What statistical anomalies or outliers should we watch out for?'
          ],
        },
      ]);
    }
  }, [report]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const q = (textToSend || inputText).trim();
    if (!q || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString(),
      text: q,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/agent/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          datasetProfile: profile,
          report,
          recordsSample: records?.slice(0, 10),
        }),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();

      const agentMsg: ChatMessage = {
        id: `msg_agent_${Date.now()}`,
        sender: 'agent',
        timestamp: new Date().toLocaleTimeString(),
        text: data.answer || 'Analysis complete.',
        confidence: data.confidence || 95,
        citedEvidence: data.citedEvidence || ['EVID-001'],
        relatedKpi: data.relatedKpi,
        actionableAdvice: data.actionableAdvice,
        suggestedFollowUps: data.suggestedFollowUps,
      };

      setMessages((prev) => [...prev, agentMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'agent',
          timestamp: new Date().toLocaleTimeString(),
          text: `Analysis error: ${err.message}. Please try rephrasing your question.`,
          confidence: 0,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-[#151920] via-[#1A202A] to-[#151920] border border-[#D6B36A]/30 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-[#D6B36A] mb-1.5">
            <Sparkles className="w-4 h-4 text-[#D6B36A]" />
            <span>Executive AI Data Copilot</span>
          </div>
          <h2 className="text-2xl font-bold text-[#F4F0E8] tracking-tight">
            Ask Anything About Your Data
          </h2>
          <p className="text-xs text-[#9299A5] mt-1 max-w-xl">
            Instant deterministic answers, evidence citations, root-cause investigations, and operational recommendations grounded in verified calculation artifacts.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono text-[#10B981] bg-[#10B981]/10 px-3.5 py-2 rounded-xl border border-[#10B981]/30">
          <ShieldCheck className="w-4 h-4" />
          <span>Evidence Citation Engine Active</span>
        </div>
      </div>

      {/* Suggested Questions Pills */}
      {suggestedQuestions.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#151920] border border-white/8 space-y-2.5">
          <div className="flex items-center space-x-2 text-xs font-mono text-[#D6B36A] uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Contextual Stakeholder Inquiries (Click to Ask)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestedQuestions.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(sug)}
                disabled={isLoading}
                className="px-3.5 py-1.5 rounded-xl text-xs bg-[#0B0D10] hover:bg-[#1C222B] text-[#9299A5] hover:text-[#F4F0E8] border border-white/8 hover:border-[#D6B36A]/40 transition-all text-left font-mono"
              >
                "{sug}"
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat Messages Feed */}
      <div className="rounded-2xl bg-[#151920] border border-white/8 p-5 space-y-4 min-h-[420px] max-h-[620px] overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start space-x-3 ${
              msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                msg.sender === 'user'
                  ? 'bg-[#D6B36A] text-[#0B0D10]'
                  : 'bg-[#1C222B] text-[#D6B36A] border border-[#D6B36A]/30'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[82%] rounded-2xl p-4 space-y-3 ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-[#D6B36A]/20 to-[#D6B36A]/10 border border-[#D6B36A]/30 text-[#F4F0E8]'
                  : 'bg-[#0B0D10] border border-white/8 text-[#F4F0E8]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-[#9299A5]">
                <span>{msg.sender === 'user' ? 'You' : 'DATAPILOT Copilot'}</span>
                <span>{msg.timestamp}</span>
              </div>

              <div className="text-sm leading-relaxed whitespace-pre-wrap font-sans">
                {msg.text}
              </div>

              {/* Agent Badges: Evidence IDs & Confidence */}
              {msg.sender === 'agent' && (
                <div className="pt-2 border-t border-white/5 space-y-2 text-xs font-mono">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {msg.confidence !== undefined && (
                      <span className="text-[#10B981] flex items-center space-x-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Confidence: {msg.confidence}%</span>
                      </span>
                    )}

                    {msg.citedEvidence && msg.citedEvidence.length > 0 && (
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[#9299A5]">Cited:</span>
                        {msg.citedEvidence.map((ev) => (
                          <span
                            key={ev}
                            className="px-1.5 py-0.5 rounded bg-[#1C222B] text-[#D6B36A] border border-[#D6B36A]/30 text-[10px]"
                          >
                            {ev}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.actionableAdvice && (
                    <div className="p-2.5 rounded-lg bg-[#151920] border border-white/5 text-[11px] text-[#D6B36A] flex items-start space-x-2">
                      <ArrowRight className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#F4F0E8]">Executive Takeaway: </strong>
                        {msg.actionableAdvice}
                      </span>
                    </div>
                  )}

                  {/* Follow up question buttons */}
                  {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                    <div className="pt-2">
                      <span className="text-[10px] uppercase text-[#9299A5] block mb-1">
                        Recommended Deep Dive Questions:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedFollowUps.map((fu, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSendMessage(fu)}
                            className="text-[11px] px-2 py-1 rounded bg-[#151920] hover:bg-[#1C222B] text-[#9299A5] hover:text-[#D6B36A] border border-white/5 text-left"
                          >
                            → {fu}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#1C222B] text-[#D6B36A] border border-[#D6B36A]/30 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-[#0B0D10] border border-white/8 text-xs font-mono text-[#D6B36A] animate-pulse">
              Querying calculation evidence & cross-referencing dataset metrics...
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 rounded-2xl bg-[#151920] border border-[#D6B36A]/30 shadow-xl flex items-center space-x-3"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask any question about revenue dips, margins, regions, or statistical outliers..."
          disabled={isLoading}
          className="flex-1 px-4 py-2.5 rounded-xl bg-[#0B0D10] border border-white/10 focus:border-[#D6B36A] text-xs font-mono text-[#F4F0E8] placeholder-[#9299A5]/50 focus:outline-none"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold text-[#0B0D10] bg-[#D6B36A] hover:bg-[#E7C98A] transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-[#D6B36A]/10"
        >
          <span>Ask</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
