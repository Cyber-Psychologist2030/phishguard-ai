import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getAnalysisDetailLocal } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../lib/utils';
import { AnalysisResultView } from '../components/AnalysisResultView';

export function AnalysisDetailPage() {
  const { profile } = useAuth();
  const { type, id } = useParams<{ type: string; id: string }>();
  const navigate = useNavigate();

  const detail = useMemo(() => {
    if (!profile || (type !== 'email' && type !== 'url') || !id) return null;
    return getAnalysisDetailLocal(profile.id, type, Number(id));
  }, [profile, type, id]);

  return (
    <div className="space-y-6">
      <Link
        to="/app/history"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to History
      </Link>

      {!detail ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-700 dark:text-red-300">
          Analysis record not found in local storage.
        </div>
      ) : detail.type === 'email' ? (
        <AnalysisResultView
          title={detail.record.subject}
          subtitle={detail.record.senderAddress || detail.record.fileName || 'Pasted email content'}
          riskScore={detail.record.riskScore}
          riskLevel={detail.record.riskLevel}
          confidenceScore={detail.record.confidenceScore}
          summary={detail.record.summary}
          recommendedActions={detail.record.recommendedActions}
          findings={detail.findings}
          aiExplanation={detail.record.aiExplanation}
          analysisSource={detail.record.analysisSource}
          extractedUrls={detail.record.extractedUrls}
          metadata={[
            { label: 'Analyzed', value: formatDateTime(detail.record.createdAt) },
            { label: 'Sender Domain', value: detail.record.senderDomain || 'Not parsed' },
            { label: 'Reply-To', value: detail.record.replyTo || 'Same / none' },
            { label: 'Links Found', value: String(detail.record.extractedUrls.length) },
          ]}
          onAskAssistant={() => navigate(`/app/assistant?type=email&id=${detail.record.id}`)}
        />
      ) : (
        <AnalysisResultView
          title={detail.record.domain}
          subtitle={detail.record.normalizedUrl}
          riskScore={detail.record.riskScore}
          riskLevel={detail.record.riskLevel}
          confidenceScore={detail.record.confidenceScore}
          summary={detail.record.summary}
          recommendedActions={detail.record.recommendedActions}
          findings={detail.findings}
          aiExplanation={detail.record.aiExplanation}
          analysisSource={detail.record.analysisSource}
          metadata={[
            { label: 'Analyzed', value: formatDateTime(detail.record.createdAt) },
            { label: 'Protocol', value: detail.record.isHttps ? 'HTTPS' : 'HTTP' },
            { label: 'Shortener', value: detail.record.isShortener ? 'Yes' : 'No' },
            { label: 'Lookalike Target', value: detail.record.lookalikeTarget || 'None' },
          ]}
          onAskAssistant={() => navigate(`/app/assistant?type=url&id=${detail.record.id}`)}
        />
      )}
    </div>
  );
}
