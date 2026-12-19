import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MailSearch, Upload, X } from 'lucide-react';
import { runAndSaveEmailAnalysis } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Surface, Textarea } from '../components/ui/primitives';
import { AnalysisResultView } from '../components/AnalysisResultView';
import type { EmailAnalysisRecord, FindingItem } from '../types/api';

const ACCEPTED_EXTENSIONS = ['.eml', '.txt', '.msg', '.log'];

export function EmailScannerPage() {
  const { profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [subject, setSubject] = useState('');
  const [sender, setSender] = useState('');
  const [rawEmail, setRawEmail] = useState('');
  const [fileName, setFileName] = useState('');
  const [includeSummary, setIncludeSummary] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    analysis: EmailAnalysisRecord;
    findings: FindingItem[];
  } | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      setError(`Unsupported file type. Please upload ${ACCEPTED_EXTENSIONS.join(', ')} files.`);
      return;
    }
    if (file.size > 1_500_000) {
      setError('Email file is too large (max 1.5 MB).');
      return;
    }
    try {
      const content = await file.text();
      setRawEmail(content);
      setFileName(file.name);
      setError(null);
    } catch {
      setError('Unable to read the selected file.');
    }
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (rawEmail.trim().length < 10) {
      setError('Please paste at least 10 characters of email content or upload an .eml / .txt file.');
      return;
    }
    setError(null);
    const saved = runAndSaveEmailAnalysis(profile, {
      rawEmail,
      subject: subject.trim() || undefined,
      sender: sender.trim() || undefined,
      fileName: fileName || undefined,
      includeSummary,
    });
    setResult(saved);
    refreshProfile();
  };

  const clearForm = () => {
    setSubject('');
    setSender('');
    setRawEmail('');
    setFileName('');
    setError(null);
    setResult(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Email Phishing Scanner
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Paste suspicious email text or upload a raw <span className="font-mono">.eml</span> file
          to inspect headers, SPF/DKIM/DMARC, sender spoofing, urgency cues, and embedded links.
        </p>
      </div>

      <Surface className="p-6">
        <form onSubmit={handleAnalyze} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="email-sender" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Sender Address (optional if included in headers)
              </label>
              <Input
                id="email-sender"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="e.g. Support <alerts@example.com>"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="email-subject" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Subject Line (optional if included in headers)
              </label>
              <Input
                id="email-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Urgent: Verify your account"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="email-body" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Email Headers & Body Content
              </label>
              <div className="flex items-center gap-3">
                {fileName && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-700 dark:text-cyan-400">
                    {fileName}
                    <button
                      type="button"
                      onClick={() => {
                        setFileName('');
                        if (fileRef.current) fileRef.current.value = '';
                      }}
                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Remove file"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept=".eml,.txt,.msg,.log"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-700 hover:underline dark:text-cyan-400 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload .eml / .txt
                </button>
              </div>
            </div>
            <Textarea
              id="email-body"
              rows={9}
              value={rawEmail}
              onChange={(e) => setRawEmail(e.target.value)}
              placeholder="Paste the full email headers and message body here..."
              className="font-mono text-xs leading-relaxed"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-4 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#1B2C47]">
            <label className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSummary}
                onChange={(e) => setIncludeSummary(e.target.checked)}
                className="h-4 w-4 rounded border-slate-400 accent-cyan-500"
              />
              <span>Include plain-language guided explanation</span>
            </label>

            <div className="flex items-center gap-3">
              <Button type="button" variant="secondary" onClick={clearForm}>
                Clear
              </Button>
              <Button type="submit">
                <MailSearch className="h-4 w-4" />
                Analyze Email
              </Button>
            </div>
          </div>
        </form>
      </Surface>

      {result && (
        <AnalysisResultView
          title={result.analysis.subject}
          subtitle={result.analysis.senderAddress || result.analysis.fileName || 'Pasted email content'}
          riskScore={result.analysis.riskScore}
          riskLevel={result.analysis.riskLevel}
          confidenceScore={result.analysis.confidenceScore}
          summary={result.analysis.summary}
          recommendedActions={result.analysis.recommendedActions}
          findings={result.findings}
          aiExplanation={result.analysis.aiExplanation}
          analysisSource={result.analysis.analysisSource}
          extractedUrls={result.analysis.extractedUrls}
          metadata={[
            { label: 'Sender Domain', value: result.analysis.senderDomain || 'Not parsed' },
            { label: 'Reply-To', value: result.analysis.replyTo || 'Same / none' },
            { label: 'Extracted Links', value: String(result.analysis.extractedUrls.length) },
            { label: 'Verdict', value: result.analysis.isPhishing ? 'Likely Phishing' : 'No Strong Threat' },
          ]}
          onAskAssistant={() => navigate(`/app/assistant?type=email&id=${result.analysis.id}`)}
        />
      )}
    </div>
  );
}
