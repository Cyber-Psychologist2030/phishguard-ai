import type { EmailAnalysisRecord, FindingItem, UrlAnalysisRecord } from '../types/api';

const SHORTENER_DOMAINS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'cutt.ly',
  'is.gd',
  'ow.ly',
  'buff.ly',
  'tiny.cc',
  'goo.gl',
  'shorturl.at',
  'rebrand.ly',
  'lnkd.in',
  's.id',
  't.ly',
]);

const HIGH_RISK_TLDS = new Set([
  'zip',
  'mov',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'top',
  'click',
  'xyz',
  'rest',
  'buzz',
  'support',
  'secure',
  'account',
  'login',
  'verify',
  'country',
  'work',
  'loan',
]);

const PROTECTED_BRANDS = [
  'microsoft',
  'google',
  'apple',
  'amazon',
  'paypal',
  'netflix',
  'facebook',
  'instagram',
  'linkedin',
  'dropbox',
  'adobe',
  'chase',
  'bankofamerica',
  'wellsfargo',
  'citibank',
  'dhl',
  'fedex',
  'usps',
  'github',
  'stripe',
  'shopify',
  'zoom',
  'slack',
  'okta',
  'binance',
  'coinbase',
];

const FREE_WEBMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'aol.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
  'yandex.com',
  'mail.com',
  'gmx.com',
  'zoho.com',
]);

const BRAND_KEYWORDS = [
  'microsoft',
  'office 365',
  'google',
  'apple',
  'paypal',
  'amazon',
  'netflix',
  'dhl',
  'fedex',
  'usps',
  'chase',
  'bank of america',
  'wells fargo',
  'irs',
  'dropbox',
  'adobe',
  'docusign',
  'hr department',
  'payroll',
  'it helpdesk',
  'security team',
];

const SUSPICIOUS_PARAM_NAMES = new Set([
  'redirect',
  'redirect_uri',
  'redirect_url',
  'next',
  'url',
  'target',
  'dest',
  'destination',
  'goto',
  'continue',
  'return',
  'returnurl',
  'callback',
  'token',
  'session',
  'auth',
  'password',
  'passwd',
  'login',
  'email',
  'verify',
  'account',
]);

const SUSPICIOUS_PATH_KEYWORDS = [
  'login',
  'signin',
  'sign-in',
  'verify',
  'verification',
  'confirm',
  'update-account',
  'security-check',
  'unlock',
  'reset-password',
  'webscr',
  'billing',
  'suspended',
  'wallet-connect',
  'oauth',
  'sso',
];

const URGENCY_PATTERNS: Array<{ regex: RegExp; label: string; impact: number }> = [
  {
    regex: /\b(within\s+\d+\s+(?:hour|hours|minute|minutes)|24\s*hours?|immediately|urgent action|act now|final notice|last warning)\b/i,
    label: 'Manufactured urgency / short deadline',
    impact: 14,
  },
  {
    regex: /\b(account\s+(?:has been\s+)?(?:suspended|locked|disabled|compromised|terminated|restricted)|unusual sign-?in|unauthorized access)\b/i,
    label: 'Account suspension or fear trigger',
    impact: 16,
  },
  {
    regex: /\b(verify your (?:account|identity|password|credentials|email)|confirm your (?:password|banking|billing|payment)|update your payment)\b/i,
    label: 'Direct credential or payment request',
    impact: 20,
  },
  {
    regex: /\b(wire transfer|gift card|crypto|bitcoin|usdt|bank details changed|new routing number|urgent invoice)\b/i,
    label: 'High-risk financial payment cue',
    impact: 22,
  },
  {
    regex: /\b(do not call|keep this confidential|i am in a meeting|strictly confidential|between us)\b/i,
    label: 'Secrecy / anti-verification pressure',
    impact: 18,
  },
  {
    regex: /\b(you(?:'ve| have)\s+won|claim your prize|lottery|inheritance|refund available|tax refund)\b/i,
    label: 'Too-good-to-be-true lure',
    impact: 15,
  },
];

const RISKY_EXT_REGEX = /\b[\w\-. ()]+\.(?:exe|scr|bat|cmd|ps1|vbs|js|jar|iso|img|zip|rar|7z|docm|xlsm|pptm|html|htm|lnk)\b/gi;
const URL_REGEX = /https?:\/\/[^\s<>"')\]}]+/gi;

function classifyRisk(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeHomoglyphs(input: string): string {
  return input
    .toLowerCase()
    .replaceAll('0', 'o')
    .replaceAll('1', 'l')
    .replaceAll('3', 'e')
    .replaceAll('5', 's')
    .replaceAll('rn', 'm')
    .replaceAll('vv', 'w')
    .replaceAll('-', '');
}

function isIpv4(host: string): boolean {
  const match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return false;
  return match.slice(1).every((oct) => {
    const n = Number(oct);
    return n >= 0 && n <= 255;
  });
}

function isPrivateOrLocalHost(host: string): boolean {
  const lower = host.toLowerCase().replace(/\.$/, '');
  if (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === 'metadata.google.internal' ||
    lower === '::1' ||
    lower === '[::1]'
  ) {
    return true;
  }
  if (isIpv4(lower)) {
    const [a, b] = lower.split('.').map(Number);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  return false;
}

export function detectBrandLookalike(domain: string): { brand: string; reason: string } | null {
  const parts = domain.toLowerCase().split('.').filter(Boolean);
  if (parts.length < 2) return null;

  const lastTwo = parts.slice(-2).join('.');
  const isTwoPartSuffix = ['co.uk', 'org.uk', 'com.au', 'co.jp', 'com.br', 'co.in'].includes(lastTwo);
  const sldIndex = isTwoPartSuffix ? Math.max(0, parts.length - 3) : Math.max(0, parts.length - 2);
  const sld = parts[sldIndex] ?? '';
  const subdomains = parts.slice(0, sldIndex).join('.');
  const normalizedSld = normalizeHomoglyphs(sld);

  for (const brand of PROTECTED_BRANDS) {
    if (
      sld === brand &&
      (parts[sldIndex + 1] === 'com' ||
        parts[sldIndex + 1] === 'org' ||
        parts[sldIndex + 1] === 'net' ||
        isTwoPartSuffix)
    ) {
      continue;
    }
    if (subdomains.includes(brand) && sld !== brand) {
      return {
        brand,
        reason: `Subdomain contains "${brand}" while the actual registered domain is "${parts.slice(sldIndex).join('.')}".`,
      };
    }
    if (sld.includes(brand) && sld !== brand) {
      return {
        brand,
        reason: `Registered domain "${sld}" combines "${brand}" with extra words commonly used in spoofing.`,
      };
    }
    if (normalizedSld === brand && sld !== brand) {
      return {
        brand,
        reason: `Registered domain "${sld}" uses lookalike characters mimicking "${brand}".`,
      };
    }
    if (brand.length >= 6 && sld.length >= 5 && Math.abs(normalizedSld.length - brand.length) <= 1) {
      if (levenshtein(normalizedSld, brand) === 1) {
        return {
          brand,
          reason: `Registered domain "${sld}" is one character away from "${brand}" (possible typosquatting).`,
        };
      }
    }
  }
  return null;
}

function extractEmailAddress(headerValue: string): { displayName: string; address: string; domain: string } {
  const angleMatch = headerValue.match(/^([^<]*)<([^>]+)>/);
  const displayName = angleMatch ? angleMatch[1].trim().replace(/^["']|["']$/g, '') : '';
  const rawAddr = angleMatch ? angleMatch[2].trim() : headerValue.trim();
  const emailMatch = rawAddr.match(/[A-Z0-9._%+-]+@([A-Z0-9.-]+\.[A-Z]{2,})/i);
  if (!emailMatch) {
    return { displayName, address: rawAddr.slice(0, 140), domain: '' };
  }
  return {
    displayName,
    address: emailMatch[0].toLowerCase(),
    domain: emailMatch[1].toLowerCase(),
  };
}

function parseHeaders(raw: string): { headers: Record<string, string>; body: string; hasHeaders: boolean } {
  const normalized = raw.replace(/\r\n/g, '\n');
  const splitIdx = normalized.indexOf('\n\n');
  const headCandidate = splitIdx > 0 ? normalized.slice(0, splitIdx) : normalized.slice(0, 2000);
  const headerLines = headCandidate.split('\n');
  const headers: Record<string, string> = {};
  let matchedCount = 0;
  let lastKey = '';

  for (const line of headerLines) {
    if (/^[ \t]+/.test(line) && lastKey) {
      headers[lastKey] = `${headers[lastKey]} ${line.trim()}`.trim();
      continue;
    }
    const m = line.match(/^([A-Za-z-]+):\s*(.+)$/);
    if (m) {
      const key = m[1].toLowerCase();
      if (
        ['from', 'to', 'subject', 'reply-to', 'return-path', 'date', 'authentication-results', 'received-spf'].includes(
          key,
        )
      ) {
        headers[key] = headers[key] ? `${headers[key]} | ${m[2].trim()}` : m[2].trim();
        lastKey = key;
        matchedCount += 1;
      } else {
        lastKey = '';
      }
    }
  }

  const hasHeaders = matchedCount >= 1;
  const body = hasHeaders && splitIdx > 0 ? normalized.slice(splitIdx + 2) : normalized;
  return { headers, body, hasHeaders };
}

function buildGuidedExplanation(params: {
  type: 'email' | 'url';
  target: string;
  riskScore: number;
  riskLevel: string;
  findings: FindingItem[];
}): string {
  if (params.findings.length === 0) {
    return `This ${params.type} (${params.target}) scored ${params.riskScore}/100 (${params.riskLevel} risk) because no heuristic spoofing, urgency, or deceptive link indicators were triggered. Automated client-side checks cannot guarantee complete safety, so continue confirming unexpected requests through official channels.`;
  }

  const top = params.findings
    .slice()
    .sort((a, b) => b.scoreImpact - a.scoreImpact)
    .slice(0, 3)
    .map((f) => f.title)
    .join(', ');

  return `This ${params.type} scored ${params.riskScore}/100 (${params.riskLevel} risk) based on ${params.findings.length} detected signal(s), led by: ${top}.\n\nWhen multiple indicators appear together—especially impersonation cues combined with urgency or deceptive links—avoid interacting with the message or entering credentials. Verify the request independently using an official website or trusted phone number.`;
}

export interface LocalEmailScanOutput {
  data: Omit<EmailAnalysisRecord, 'id' | 'createdAt'>;
  findings: FindingItem[];
}

export function analyzeEmailLocal(input: {
  rawEmail: string;
  subject?: string;
  sender?: string;
  fileName?: string;
  includeSummary?: boolean;
}): LocalEmailScanOutput {
  const rawEmail = input.rawEmail.trim();
  const parsed = parseHeaders(rawEmail);
  const subject = (input.subject?.trim() || parsed.headers['subject'] || '(No subject)').slice(0, 220);
  const fromRaw = input.sender?.trim() || parsed.headers['from'] || '';
  const replyToRaw = parsed.headers['reply-to'] || '';
  const returnPathRaw = parsed.headers['return-path'] || '';

  const fromParsed = extractEmailAddress(fromRaw);
  const replyToParsed = extractEmailAddress(replyToRaw);
  const returnPathParsed = extractEmailAddress(returnPathRaw);

  const findings: FindingItem[] = [];
  let score = 0;

  const addFinding = (f: FindingItem) => {
    findings.push(f);
    score += f.scoreImpact;
  };

  if (fromParsed.domain && replyToParsed.domain && fromParsed.domain !== replyToParsed.domain) {
    addFinding({
      category: 'Sender Authentication',
      severity: 'high',
      title: 'Reply-To domain does not match From domain',
      evidence: `From: ${fromParsed.domain} | Reply-To: ${replyToParsed.domain}`,
      explanation: 'Attackers often spoof a familiar sender address while redirecting replies to a mailbox they control.',
      scoreImpact: 24,
    });
  }

  if (fromParsed.domain && returnPathParsed.domain && fromParsed.domain !== returnPathParsed.domain) {
    addFinding({
      category: 'Sender Authentication',
      severity: 'medium',
      title: 'Return-Path domain differs from From domain',
      evidence: `From: ${fromParsed.domain} | Return-Path: ${returnPathParsed.domain}`,
      explanation: 'A mismatched bounce domain can be normal for newsletters, but combined with urgency it can signal spoofing.',
      scoreImpact: 12,
    });
  }

  const authHeader = `${parsed.headers['authentication-results'] || ''} ${parsed.headers['received-spf'] || ''}`.toLowerCase();
  if (authHeader.trim().length > 0) {
    if (/\bspf=(fail|softfail|permerror)\b/.test(authHeader)) {
      addFinding({
        category: 'Sender Authentication',
        severity: 'high',
        title: 'SPF authentication check failed',
        evidence: authHeader.match(/spf=[a-z]+/)?.[0] || 'spf=fail',
        explanation: 'The sending server is not authorized for the claimed domain.',
        scoreImpact: 24,
      });
    }
    if (/\bdkim=(fail|permerror)\b/.test(authHeader)) {
      addFinding({
        category: 'Sender Authentication',
        severity: 'high',
        title: 'DKIM cryptographic signature failed',
        evidence: authHeader.match(/dkim=[a-z]+/)?.[0] || 'dkim=fail',
        explanation: 'The message signature could not be verified, meaning headers or content may have been altered.',
        scoreImpact: 22,
      });
    }
    if (/\bdmarc=fail\b/.test(authHeader)) {
      addFinding({
        category: 'Sender Authentication',
        severity: 'critical',
        title: 'DMARC alignment check failed',
        evidence: 'dmarc=fail',
        explanation: 'DMARC failed alignment with the visible From domain—a strong spoofing indicator.',
        scoreImpact: 28,
      });
    }
  }

  if (fromParsed.domain) {
    const lookalike = detectBrandLookalike(fromParsed.domain);
    if (lookalike) {
      addFinding({
        category: 'Brand Impersonation',
        severity: 'critical',
        title: `Sender domain mimics ${lookalike.brand}`,
        evidence: fromParsed.domain,
        explanation: lookalike.reason,
        scoreImpact: 36,
      });
    }
  }

  const combinedHeaderText = `${fromParsed.displayName} ${subject}`.toLowerCase();
  const claimedBrand = BRAND_KEYWORDS.find((kw) => combinedHeaderText.includes(kw));
  if (claimedBrand && fromParsed.domain && FREE_WEBMAIL_DOMAINS.has(fromParsed.domain)) {
    addFinding({
      category: 'Brand Impersonation',
      severity: 'high',
      title: `Free webmail used to impersonate "${claimedBrand}"`,
      evidence: fromParsed.address,
      explanation: `Legitimate ${claimedBrand} alerts do not originate from personal free webmail domains like ${fromParsed.domain}.`,
      scoreImpact: 28,
    });
  }

  const fullText = `${subject}\n${parsed.body}`;
  for (const pat of URGENCY_PATTERNS) {
    const match = fullText.match(pat.regex);
    if (match) {
      addFinding({
        category: 'Social Engineering',
        severity: pat.impact >= 20 ? 'high' : 'medium',
        title: pat.label,
        evidence: match[0].slice(0, 120),
        explanation: 'This phrasing matches common psychological pressure tactics used to rush recipients.',
        scoreImpact: pat.impact,
      });
    }
  }

  if (/\b(dear (?:customer|user|member|valued customer|account holder|sir\/madam))\b/i.test(fullText) && score >= 14) {
    addFinding({
      category: 'Social Engineering',
      severity: 'low',
      title: 'Generic greeting in an urgent message',
      evidence: fullText.match(/\b(dear (?:customer|user|member|valued customer|account holder|sir\/madam))\b/i)?.[0] || '',
      explanation: 'Bulk phishing messages typically address recipients generically instead of by name.',
      scoreImpact: 8,
    });
  }

  const rawUrls = Array.from(new Set((fullText.match(URL_REGEX) || []).map((u) => u.replace(/[.,;:!?)]+$/, '')))).slice(0, 20);
  let flaggedUrlCount = 0;

  for (const u of rawUrls) {
    try {
      const urlObj = new URL(u);
      const host = urlObj.hostname.toLowerCase();
      const tld = host.split('.').pop() || '';
      const lookalike = detectBrandLookalike(host);

      if (lookalike) {
        flaggedUrlCount += 1;
        addFinding({
          category: 'Embedded Links',
          severity: 'critical',
          title: `Embedded link mimics ${lookalike.brand}`,
          evidence: u.slice(0, 120),
          explanation: lookalike.reason,
          scoreImpact: 32,
        });
      } else if (SHORTENER_DOMAINS.has(host)) {
        flaggedUrlCount += 1;
        addFinding({
          category: 'Embedded Links',
          severity: 'medium',
          title: 'Message contains a shortened link',
          evidence: u.slice(0, 120),
          explanation: 'Shortened URLs conceal their real destination. Inspect them before opening.',
          scoreImpact: 14,
        });
      } else if (urlObj.protocol === 'http:') {
        flaggedUrlCount += 1;
        addFinding({
          category: 'Embedded Links',
          severity: 'medium',
          title: 'Unencrypted HTTP link in email',
          evidence: u.slice(0, 120),
          explanation: 'Legitimate login and account notices should point to HTTPS domains.',
          scoreImpact: 10,
        });
      } else if (HIGH_RISK_TLDS.has(tld) || isPrivateOrLocalHost(host)) {
        flaggedUrlCount += 1;
        addFinding({
          category: 'Embedded Links',
          severity: 'high',
          title: 'Suspicious domain or TLD in embedded link',
          evidence: u.slice(0, 120),
          explanation: `Embedded link points to ${host}, which uses a high-risk TLD or restricted host.`,
          scoreImpact: 18,
        });
      }
      if (flaggedUrlCount >= 3) break;
    } catch {
      // ignore invalid fragments
    }
  }

  const anchorRegex = /<a\s+[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>([^<]+)<\/a>/gi;
  let anchorMatch: RegExpExecArray | null;
  while ((anchorMatch = anchorRegex.exec(rawEmail)) !== null) {
    const hrefUrl = anchorMatch[1];
    const displayText = anchorMatch[2].trim();
    if (/^https?:\/\//i.test(displayText)) {
      try {
        const hrefHost = new URL(hrefUrl).hostname.toLowerCase();
        const textHost = new URL(displayText).hostname.toLowerCase();
        if (hrefHost !== textHost) {
          addFinding({
            category: 'Deceptive Markup',
            severity: 'critical',
            title: 'Link text does not match actual destination URL',
            evidence: `Shown: ${textHost} | Actual: ${hrefHost}`,
            explanation: 'HTML links can show one domain while sending clicks to a completely different site.',
            scoreImpact: 32,
          });
          break;
        }
      } catch {
        // ignore unparseable anchor
      }
    }
  }

  const riskyFiles = Array.from(new Set(fullText.match(RISKY_EXT_REGEX) || [])).slice(0, 3);
  if (riskyFiles.length > 0) {
    addFinding({
      category: 'Attachments',
      severity: 'high',
      title: 'Potentially risky attachment file type referenced',
      evidence: riskyFiles.join(', '),
      explanation: 'Executable, archive, macro-enabled, or HTML attachments are common vectors for malware and fake login forms.',
      scoreImpact: 20,
    });
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const riskLevel = classifyRisk(finalScore);
  const isPhishing = finalScore >= 50;

  let confidenceScore = 55;
  if (parsed.hasHeaders) confidenceScore += 18;
  if (fromParsed.domain) confidenceScore += 10;
  if (rawUrls.length > 0) confidenceScore += 7;
  if (rawEmail.length >= 250) confidenceScore += 5;
  confidenceScore = Math.min(95, confidenceScore);

  const recommendedActions: string[] = [];
  if (riskLevel === 'critical' || riskLevel === 'high') {
    recommendedActions.push('Do not click any links, reply to the sender, or open attachments.');
    recommendedActions.push('Verify the request independently using an official website or trusted phone number.');
    recommendedActions.push('Mark the message as phishing in your email client and alert IT/security if received at work.');
  } else if (riskLevel === 'medium') {
    recommendedActions.push('Inspect any embedded links using the URL Security Checker before opening them.');
    recommendedActions.push('Confirm the sender address directly if the email asks for account changes or documents.');
  } else {
    recommendedActions.push('No major phishing indicators triggered from the submitted content.');
    recommendedActions.push('Include full .eml headers for SPF/DKIM/DMARC inspection if you remain unsure.');
  }

  const summary =
    riskLevel === 'critical'
      ? `Critical phishing risk (${finalScore}/100): ${findings.length} high-signal indicator(s) detected across sender, language, or links.`
      : riskLevel === 'high'
        ? `High phishing risk (${finalScore}/100): suspicious impersonation, urgency, or link indicators found.`
        : riskLevel === 'medium'
          ? `Moderate risk (${finalScore}/100): cautious signals detected; verify sender and links before acting.`
          : `Low risk (${finalScore}/100): no strong phishing patterns were identified in the provided text.`;

  const aiExplanation = input.includeSummary
    ? buildGuidedExplanation({
        type: 'email',
        target: subject,
        riskScore: finalScore,
        riskLevel,
        findings,
      })
    : '';

  return {
    data: {
      subject,
      senderAddress: fromParsed.address || fromRaw.slice(0, 140),
      senderDomain: fromParsed.domain,
      replyTo: replyToParsed.address || replyToRaw.slice(0, 140),
      rawSnippet: rawEmail.slice(0, 2400),
      fileName: (input.fileName || '').slice(0, 140),
      riskScore: finalScore,
      riskLevel,
      confidenceScore,
      isPhishing,
      summary,
      extractedUrls: rawUrls,
      recommendedActions,
      analysisSource: input.includeSummary ? 'heuristic+guided' : 'heuristic',
      aiExplanation,
    },
    findings,
  };
}

export interface LocalUrlScanOutput {
  data: Omit<UrlAnalysisRecord, 'id' | 'createdAt'>;
  findings: FindingItem[];
}

export function analyzeUrlLocal(rawInput: string, includeSummary = true): LocalUrlScanOutput {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Please enter a URL to inspect.');
  }
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Please enter a valid web address (for example: https://example.com).');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported URL scheme "${parsed.protocol}". Only http:// and https:// URLs are allowed.`);
  }
  if (!parsed.hostname) {
    throw new Error('Invalid URL: missing domain name.');
  }

  const findings: FindingItem[] = [];
  let score = 0;

  const addFinding = (f: FindingItem) => {
    findings.push(f);
    score += f.scoreImpact;
  };

  const domain = parsed.hostname.toLowerCase().replace(/\.$/, '');
  const scheme = parsed.protocol.replace(':', '');
  const isHttps = parsed.protocol === 'https:';
  const labels = domain.split('.').filter(Boolean);
  const tld = labels[labels.length - 1] ?? '';
  const isShortener = SHORTENER_DOMAINS.has(domain);

  if (!isHttps) {
    addFinding({
      category: 'Transport Security',
      severity: 'medium',
      title: 'Insecure HTTP connection',
      evidence: `${parsed.protocol}//${domain}`,
      explanation: 'This link does not enforce HTTPS encryption, leaving traffic exposed to interception.',
      scoreImpact: 14,
    });
  }

  if (parsed.username || parsed.password) {
    addFinding({
      category: 'Deceptive Structure',
      severity: 'critical',
      title: 'Embedded username/credential syntax (@) in URL',
      evidence: parsed.href.slice(0, 120),
      explanation: 'Attackers place a trusted brand before "@" so users miss the real destination domain after it.',
      scoreImpact: 35,
    });
  }

  if (isPrivateOrLocalHost(domain)) {
    addFinding({
      category: 'Network Safety',
      severity: 'high',
      title: 'Private, loopback, or internal host address',
      evidence: domain,
      explanation: 'This URL points to a local or internal network target rather than a normal public website.',
      scoreImpact: 24,
    });
  } else if (isIpv4(domain)) {
    addFinding({
      category: 'Domain Reputation',
      severity: 'high',
      title: 'URL uses a raw IP address instead of a domain name',
      evidence: domain,
      explanation: 'Legitimate consumer portals rarely ask users to sign in directly via an IP address.',
      scoreImpact: 26,
    });
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    addFinding({
      category: 'Deceptive Structure',
      severity: 'medium',
      title: `Non-standard network port (${parsed.port})`,
      evidence: `:${parsed.port}`,
      explanation: 'Standard web pages run on ports 80 or 443. Unusual ports can indicate temporary phishing kits.',
      scoreImpact: 14,
    });
  }

  if (domain.includes('xn--')) {
    addFinding({
      category: 'Lookalike Domain',
      severity: 'high',
      title: 'Internationalized punycode domain detected',
      evidence: domain,
      explanation: 'Punycode (xn--) can disguise non-Latin characters to visually imitate familiar brand names.',
      scoreImpact: 28,
    });
  }

  if (labels.length >= 5) {
    addFinding({
      category: 'Deceptive Structure',
      severity: 'medium',
      title: 'Unusually deep subdomain chain',
      evidence: domain,
      explanation: `Hostname has ${labels.length} dot-separated segments, often used to push the true domain out of view.`,
      scoreImpact: 15,
    });
  }

  if (parsed.href.length > 160) {
    addFinding({
      category: 'Deceptive Structure',
      severity: 'low',
      title: 'Very long URL string',
      evidence: `${parsed.href.length} characters`,
      explanation: 'Excessively long URLs can obscure malicious redirects or tracking tokens on mobile screens.',
      scoreImpact: 8,
    });
  }

  if (isShortener) {
    addFinding({
      category: 'Obfuscation',
      severity: 'medium',
      title: 'URL shortening service hides true destination',
      evidence: domain,
      explanation: 'Shortened links mask the final domain from visual inspection.',
      scoreImpact: 18,
    });
  }

  if (HIGH_RISK_TLDS.has(tld)) {
    addFinding({
      category: 'Domain Reputation',
      severity: 'medium',
      title: `Frequently abused top-level domain (.${tld})`,
      evidence: `.${tld}`,
      explanation: `The .${tld} TLD is overrepresented in disposable phishing campaigns.`,
      scoreImpact: 16,
    });
  }

  const lookalike = detectBrandLookalike(domain);
  if (lookalike) {
    addFinding({
      category: 'Lookalike Domain',
      severity: 'critical',
      title: `Possible ${lookalike.brand} brand impersonation`,
      evidence: domain,
      explanation: lookalike.reason,
      scoreImpact: 38,
    });
  }

  const lowerPath = parsed.pathname.toLowerCase();
  const matchedPathKeywords = SUSPICIOUS_PATH_KEYWORDS.filter((kw) => lowerPath.includes(kw));
  if (matchedPathKeywords.length > 0) {
    addFinding({
      category: 'Credential Harvesting',
      severity: lookalike || HIGH_RISK_TLDS.has(tld) || !isHttps ? 'high' : 'low',
      title: 'Authentication or verification keywords in path',
      evidence: matchedPathKeywords.slice(0, 4).join(', '),
      explanation: 'Path terms targeting login or account verification increase risk on unfamiliar domains.',
      scoreImpact: lookalike || HIGH_RISK_TLDS.has(tld) ? 18 : 7,
    });
  }

  const suspiciousParams: string[] = [];
  for (const [key, val] of parsed.searchParams.entries()) {
    const lk = key.toLowerCase();
    if (SUSPICIOUS_PARAM_NAMES.has(lk)) {
      suspiciousParams.push(`${key}=${val.slice(0, 60)}`);
    } else if (/https?:\/\//i.test(val) || /%2f%2f/i.test(val)) {
      suspiciousParams.push(`${key}=(embedded URL)`);
    } else if (val.length >= 40 && /^[A-Za-z0-9+/=_-]+$/.test(val)) {
      suspiciousParams.push(`${key}=(long encoded token)`);
    }
  }
  if (suspiciousParams.length > 0) {
    addFinding({
      category: 'Redirect & Parameters',
      severity: suspiciousParams.some(
        (p) => p.includes('http') || p.includes('redirect') || p.includes('embedded'),
      )
        ? 'high'
        : 'medium',
      title: 'Suspicious query parameters detected',
      evidence: suspiciousParams.slice(0, 3).join('; '),
      explanation: 'Query parameters referencing external URLs, redirects, or credential tokens can mask phishing redirects.',
      scoreImpact: suspiciousParams.length >= 2 ? 20 : 12,
    });
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const riskLevel = classifyRisk(finalScore);
  const isPhishing = finalScore >= 50;
  const confidenceScore = Math.min(90, 72 + (findings.length >= 2 ? 10 : 0) + (lookalike ? 6 : 0));

  const recommendedActions: string[] = [];
  if (riskLevel === 'critical' || riskLevel === 'high') {
    recommendedActions.push('Do not open this link or enter any passwords, payment details, or codes.');
    recommendedActions.push('Type the official company address directly into your browser instead.');
    recommendedActions.push('Report the message to your IT/security team if received at work.');
  } else if (riskLevel === 'medium') {
    recommendedActions.push('Verify the sender and destination domain carefully before clicking.');
    recommendedActions.push('Avoid signing in or downloading files unless you expected this exact link.');
  } else {
    recommendedActions.push('No major structural phishing indicators were found in this URL.');
    recommendedActions.push('Still check the domain spelling in your browser bar before entering credentials.');
  }

  const summary =
    riskLevel === 'critical'
      ? `Critical risk (${finalScore}/100): multiple deceptive URL indicators detected targeting ${domain}.`
      : riskLevel === 'high'
        ? `High risk (${finalScore}/100): suspicious domain or redirect characteristics found for ${domain}.`
        : riskLevel === 'medium'
          ? `Moderate risk (${finalScore}/100): some caution signals found on ${domain}; verify before visiting.`
          : `Low risk (${finalScore}/100): no major phishing indicators were detected on ${domain}.`;

  const aiExplanation = includeSummary
    ? buildGuidedExplanation({
        type: 'url',
        target: domain,
        riskScore: finalScore,
        riskLevel,
        findings,
      })
    : '';

  return {
    data: {
      submittedUrl: trimmed,
      normalizedUrl: parsed.href,
      finalUrl: parsed.href,
      domain,
      scheme,
      isHttps,
      isShortener,
      redirectCount: 0,
      dnsResolved: false,
      resolvedIps: [],
      httpStatus: null,
      lookalikeTarget: lookalike?.brand ?? '',
      suspiciousParams,
      riskScore: finalScore,
      riskLevel,
      confidenceScore,
      isPhishing,
      summary,
      recommendedActions,
      analysisSource: includeSummary ? 'heuristic+guided' : 'heuristic',
      aiExplanation,
    },
    findings,
  };
}

export function buildLocalAssistantReply(
  question: string,
  attached?: {
    type: 'email' | 'url';
    target: string;
    riskScore: number;
    riskLevel: string;
    findings: FindingItem[];
  } | null,
): string {
  const q = question.toLowerCase();

  if (attached) {
    const bullets =
      attached.findings.length > 0
        ? attached.findings
            .slice(0, 5)
            .map((f) => `• [${f.severity.toUpperCase()}] ${f.title}: ${f.explanation}`)
            .join('\n')
        : '• No heuristic warning flags were triggered on this record.';

    return [
      `Based on your saved ${attached.type} scan ("${attached.target}") — Risk Score ${attached.riskScore}/100 (${attached.riskLevel}):`,
      '',
      bullets,
      '',
      attached.riskScore >= 50
        ? 'Recommended next step: Avoid clicking links, replying, or entering credentials. Confirm any request through a trusted website or phone number you already know.'
        : 'Recommended next step: Although no high-risk signals triggered, still verify the exact domain and sender if the message asks for money, files, or sign-in details.',
    ].join('\n');
  }

  if (q.includes('spoof') || q.includes('sender') || q.includes('header') || q.includes('spf') || q.includes('dkim') || q.includes('dmarc')) {
    return 'To spot a spoofed sender:\n• Always check the actual domain after "@" rather than the bold display name.\n• Compare From, Reply-To, and Return-Path domains—mismatches are a major warning sign.\n• In raw .eml headers, look for "spf=fail", "dkim=fail", or "dmarc=fail" inside Authentication-Results.\n• Be cautious when a known company or bank sends alerts from a free webmail address (like Gmail or Outlook.com).';
  }

  if (q.includes('redirect') || q.includes('shortener') || q.includes('bit.ly')) {
    return 'Safe links point straight to a domain you expect. Attackers abuse URL shorteners (bit.ly, tinyurl.com) and open-redirect parameters (?redirect=https://..., ?next=...) to disguise where a click actually lands. Paste suspicious links into the URL Checker first instead of clicking them directly.';
  }

  if (q.includes('clicked') || q.includes('accident') || q.includes('password') || q.includes('hacked')) {
    return 'If you accidentally clicked a suspicious link or entered your password:\n1. Immediately change that password from a clean device (and anywhere else you reused it).\n2. Sign out / revoke active sessions in your account security settings and enable MFA.\n3. Do not delete the phishing email yet—share its headers with your IT/security team so they can block the sender.\n4. Watch your account for unusual logins or payment alerts over the next several days.';
  }

  if (q.includes('https') || q.includes('padlock') || q.includes('ssl')) {
    return 'An HTTPS padlock only means the connection between your browser and the server is encrypted—it does NOT guarantee the website is trustworthy. Modern phishing pages easily obtain free HTTPS certificates. Always verify the root domain right before the top-level ending (for example, in "paypal.com.verify-login.xyz", the true owner is "verify-login.xyz").';
  }

  return 'I can help you inspect phishing clues using clear, practical steps. Try asking about:\n• How to spot spoofed senders and SPF/DKIM/DMARC headers\n• Why HTTPS padlocks still appear on phishing sites\n• URL shorteners and open-redirect parameters\n• What to do if you clicked a suspicious link\n\nYou can also open any saved scan in History and click "Ask AI About This Result" to review its exact findings here.';
}
