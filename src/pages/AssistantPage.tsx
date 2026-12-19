import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Bot, User, ShieldCheck } from 'lucide-react';
import { buildLocalAssistantReply } from '../lib/analyzers';
import { getAnalysisDetailLocal } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Surface } from '../components/ui/primitives';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const STARTER_PROMPTS = [
  'How can I spot a spoofed sender address in an email?',
  'What is the difference between a safe redirect and an open redirect?',
  'I accidentally clicked a suspicious link. What should I do first?',
  'Why does a phishing site still show an HTTPS padlock?',
];

export function AssistantPage() {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const contextType = searchParams.get('type') as 'email' | 'url' | null;
  const contextIdParam = searchParams.get('id');
  const contextId = contextIdParam ? Number(contextIdParam) : undefined;

  const attached = useMemo(() => {
    if (!profile || (contextType !== 'email' && contextType !== 'url') || !contextId) {
      return null;
    }
    const detail = getAnalysisDetailLocal(profile.id, contextType, contextId);
    if (!detail) return null;
    return {
      type: detail.type,
      target: detail.type === 'email' ? detail.record.subject : detail.record.domain,
      riskScore: detail.record.riskScore,
      riskLevel: detail.record.riskLevel,
      findings: detail.findings,
    };
  }, [profile, contextType, contextId]);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: attached
        ? `I loaded your saved ${attached.type} scan ("${attached.target}", score ${attached.riskScore}/100) from local storage. Ask me to explain the findings or recommend your next safety step.`
        : 'Ask me any question about phishing emails, suspicious links, SPF/DKIM/DMARC headers, or what to do after clicking something risky. Runs locally with zero API keys.',
    },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    const reply = buildLocalAssistantReply(trimmed, attached);
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: trimmed },
      { role: 'assistant', content: reply },
    ]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Cybersecurity Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Guided phishing explanations built from your saved findings—works completely offline.
          </p>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 text-teal-500" />
          <span>No API keys required · Runs locally</span>
        </p>
      </div>

      <Surface className="flex h-[600px] flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-400">
                  <Bot className="h-4 w-4" />
                </span>
              )}
              <div
                className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-800 dark:bg-[#101E35] dark:text-slate-100'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <User className="h-4 w-4" />
                </span>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {messages.length <= 1 && (
          <div className="border-t border-slate-200 px-6 py-3 dark:border-[#1B2C47]">
            <div className="flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs text-slate-700 transition-colors hover:border-cyan-500/50 hover:text-cyan-700 dark:border-[#223656] dark:bg-[#08101E] dark:text-slate-300 dark:hover:text-cyan-300 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t border-slate-200 p-4 dark:border-[#1B2C47]"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about phishing, email headers, safe links, or your scan..."
          />
          <Button type="submit" disabled={!input.trim()}>
            <Send className="h-4 w-4" />
            Send
          </Button>
        </form>
      </Surface>
    </div>
  );
}
