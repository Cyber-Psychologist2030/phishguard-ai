export interface SampleUrlOption {
  id: string;
  label: string;
  url: string;
  note: string;
  expectedHint: string;
}

export const SAMPLE_URLS: SampleUrlOption[] = [
  {
    id: 'safe-example',
    label: 'Standard HTTPS domain',
    url: 'https://www.example.com',
    note: 'Clean reserved example domain over HTTPS.',
    expectedHint: 'Low Risk Example',
  },
  {
    id: 'insecure-login',
    label: 'Unencrypted login host',
    url: 'http://secure-login.example.net',
    note: 'Uses plain HTTP with credential-themed subdomain wording.',
    expectedHint: 'Caution Example',
  },
  {
    id: 'verify-path',
    label: 'Account verification path',
    url: 'https://example.org/verify-account',
    note: 'HTTPS site containing a sensitive account-verification path.',
    expectedHint: 'Inspect Context',
  },
  {
    id: 'at-trick',
    label: 'Deceptive @ host trick',
    url: 'https://example.com@evil.example.net',
    note: 'Places a trusted-looking domain before "@"; browsers go to the host after "@".',
    expectedHint: 'Moderate Risk Example',
  },
];

export interface SampleEmailScenario {
  id: string;
  tabLabel: string;
  title: string;
  badge: string;
  senderDisplay: string;
  senderEmail: string;
  replyTo: string;
  subject: string;
  body: string;
  rawEmail: string;
  suspiciousPhrases: string[];
  educationalNote: string;
}

export const SAMPLE_EMAIL_SCENARIOS: SampleEmailScenario[] = [
  {
    id: 'account-verification',
    tabLabel: 'A. Account Verification',
    title: 'Suspicious account verification email',
    badge: 'Fictional phishing sample',
    senderDisplay: 'Northstar Security Desk',
    senderEmail: 'alerts@northstar-verify-login.xyz',
    replyTo: 'recovery-inbox@example.net',
    subject: 'Action required: Confirm your account sign-in details',
    body: [
      'Hello,',
      '',
      'We noticed an unusual sign-in attempt on your Northstar workspace account.',
      'Please verify your identity within 24 hours to avoid temporary access restriction.',
      '',
      'Confirm your account here:',
      'http://northstar-secure-check.example.net/verify-account?redirect=http://login.example.org',
      '',
      'If you do not respond, your stored messages may be paused.',
      '',
      'Thank you,',
      'Northstar Account Team',
    ].join('\n'),
    rawEmail: [
      'From: Northstar Security Desk <alerts@northstar-verify-login.xyz>',
      'Reply-To: recovery-inbox@example.net',
      'Subject: Action required: Confirm your account sign-in details',
      'Authentication-Results: spf=fail dkim=none dmarc=fail',
      '',
      'Hello,',
      '',
      'We noticed an unusual sign-in attempt on your Northstar workspace account.',
      'Please verify your identity within 24 hours to avoid temporary access restriction.',
      '',
      'Confirm your account here:',
      'http://northstar-secure-check.example.net/verify-account?redirect=http://login.example.org',
      '',
      'If you do not respond, your stored messages may be paused.',
      '',
      'Thank you,',
      'Northstar Account Team',
    ].join('\n'),
    suspiciousPhrases: [
      'within 24 hours',
      'verify your identity',
      'temporary access restriction',
      'http://northstar-secure-check.example.net/verify-account?redirect=http://login.example.org',
    ],
    educationalNote:
      'Urgent wording alone does not prove an email is malicious—legitimate security alerts can also ask you to act quickly. What makes this sample suspicious is the combination of failed SPF/DMARC headers, a mismatched Reply-To domain, an unencrypted HTTP link, and an external redirect parameter.',
  },
  {
    id: 'bank-impersonation',
    tabLabel: 'B. Bank Impersonation',
    title: 'Suspicious bank impersonation email',
    badge: 'Fictional phishing sample',
    senderDisplay: 'Harbor Credit Union',
    senderEmail: 'billing-team@harbor-cu-update.tk',
    replyTo: 'support.desk.8842@gmail.com',
    subject: 'Final notice: Pending wire transfer review',
    body: [
      'Dear Valued Customer,',
      '',
      'A pending transfer of $1,840.00 requires immediate confirmation before release.',
      'Open the attached statement file (wire_receipt_049.zip) or sign in below to cancel this payment:',
      '',
      'https://harbor-credit.example.com@portal-review.example.net/login',
      '',
      'Do not share this confirmation email with anyone.',
      '',
      'Harbor Billing Operations',
    ].join('\n'),
    rawEmail: [
      'From: Harbor Credit Union <billing-team@harbor-cu-update.tk>',
      'Reply-To: support.desk.8842@gmail.com',
      'Subject: Final notice: Pending wire transfer review',
      'Authentication-Results: spf=softfail dkim=fail dmarc=fail',
      '',
      'Dear Valued Customer,',
      '',
      'A pending transfer of $1,840.00 requires immediate confirmation before release.',
      'Open the attached statement file (wire_receipt_049.zip) or sign in below to cancel this payment:',
      '',
      'https://harbor-credit.example.com@portal-review.example.net/login',
      '',
      'Do not share this confirmation email with anyone.',
      '',
      'Harbor Billing Operations',
    ].join('\n'),
    suspiciousPhrases: [
      'Dear Valued Customer',
      'immediate confirmation',
      'wire_receipt_049.zip',
      'https://harbor-credit.example.com@portal-review.example.net/login',
    ],
    educationalNote:
      'Financial institutions do not route replies to free personal webmail accounts, attach unexpected archive files for wire cancellations, or hide login portals behind "@" URL syntax.',
  },
  {
    id: 'order-confirmation',
    tabLabel: 'C. Order Confirmation',
    title: 'Legitimate-looking order confirmation email',
    badge: 'Fictional routine sample',
    senderDisplay: 'Maple Books Store',
    senderEmail: 'orders@maplebooks.example.com',
    replyTo: 'orders@maplebooks.example.com',
    subject: 'Your order #MB-4821 has been shipped',
    body: [
      'Hi Sam,',
      '',
      'Your hardcover order #MB-4821 left our warehouse today and is scheduled to arrive in 3–5 business days.',
      '',
      'Order summary:',
      '- Designing Everyday Interfaces (Qty 1)',
      '- Total paid: $34.00',
      '',
      'You can review your receipt anytime by signing directly into maplebooks.example.com from your browser.',
      '',
      'Thanks for reading with us,',
      'Maple Books Store',
    ].join('\n'),
    rawEmail: [
      'From: Maple Books Store <orders@maplebooks.example.com>',
      'Reply-To: orders@maplebooks.example.com',
      'Subject: Your order #MB-4821 has been shipped',
      'Authentication-Results: spf=pass dkim=pass dmarc=pass',
      '',
      'Hi Sam,',
      '',
      'Your hardcover order #MB-4821 left our warehouse today and is scheduled to arrive in 3–5 business days.',
      '',
      'Order summary:',
      '- Designing Everyday Interfaces (Qty 1)',
      '- Total paid: $34.00',
      '',
      'You can review your receipt anytime by signing directly into maplebooks.example.com from your browser.',
      '',
      'Thanks for reading with us,',
      'Maple Books Store',
    ].join('\n'),
    suspiciousPhrases: [],
    educationalNote:
      'This message passes SPF/DKIM/DMARC, uses matching From and Reply-To domains, includes no deceptive links, and does not demand credentials. Even so, if you never placed an order, check directly through the merchant website rather than replying.',
  },
];

export interface ComparisonRow {
  field: string;
  suspicious: string;
  suspiciousNote: string;
  legitimate: string;
  legitimateNote: string;
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    field: 'Sender & Reply-To',
    suspicious: 'alerts@northstar-verify-login.xyz (Reply-To: recovery-inbox@example.net)',
    suspiciousNote: 'Unrelated lookalike domain and mismatched Reply-To mailbox.',
    legitimate: 'orders@maplebooks.example.com (Reply-To matches)',
    legitimateNote: 'Consistent domain with passing SPF, DKIM, and DMARC checks.',
  },
  {
    field: 'Subject line',
    suspicious: 'Final notice: Confirm account details or lose access',
    suspiciousNote: 'Pairs threat of loss with an ambiguous account request.',
    legitimate: 'Your order #MB-4821 has been shipped',
    legitimateNote: 'Specific reference number tied to an expected purchase.',
  },
  {
    field: 'Embedded links',
    suspicious: 'http://northstar-secure-check.example.net/verify?redirect=...',
    suspiciousNote: 'Plain HTTP link with an external redirect parameter.',
    legitimate: 'No urgent login link — directs you to visit the official domain directly.',
    legitimateNote: 'Avoids pressuring the reader into clicking a credential link.',
  },
  {
    field: 'Language & urgency',
    suspicious: 'Generic greeting ("Dear Valued Customer") + 24-hour threat.',
    suspiciousNote: 'Urgency combined with impersonation and link anomalies raises risk.',
    legitimate: 'Personalized greeting, calm tone, clear itemized summary.',
    legitimateNote: 'Does not ask for passwords, codes, or payment confirmation.',
  },
  {
    field: 'Recommended action',
    suspicious: 'Do not click or reply. Verify directly via your bookmarked site.',
    suspiciousNote: 'Report to IT/security and preserve headers if targeted at work.',
    legitimate: 'Verify you recognize order #MB-4821 on the official store account page.',
    legitimateNote: 'A clean appearance never guarantees safety if an order is unexpected.',
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Submit an email or URL',
    description: 'Paste raw email text, upload an .eml file, or type a suspicious link safely.',
  },
  {
    step: '02',
    title: 'Inspect security indicators',
    description: 'Read sender addresses, Reply-To alignment, SPF/DKIM/DMARC headers, and URL syntax.',
  },
  {
    step: '03',
    title: 'Analyze suspicious patterns',
    description: 'Flag lookalike domains, "@" host tricks, shorteners, redirects, and social engineering cues.',
  },
  {
    step: '04',
    title: 'Generate a risk report',
    description: 'Calculate a transparent 0–100 score, risk tier, and evidence-by-evidence breakdown.',
  },
  {
    step: '05',
    title: 'Provide safety recommendations',
    description: 'Offer clear next steps tailored to the findings so you know exactly how to respond.',
  },
];

export interface ThreatTopic {
  id: string;
  title: string;
  summary: string;
  explanation: string;
  tips: string[];
}

export const THREAT_TOPICS: ThreatTopic[] = [
  {
    id: 'email-phishing',
    title: 'Email phishing',
    summary: 'Messages disguised as trusted senders to steal credentials or trigger payments.',
    explanation:
      'Attackers imitate banks, coworkers, or software providers using forged display names, lookalike domains, and convincing pretexts to persuade recipients to click malicious links or reply with sensitive data.',
    tips: [
      'Inspect the full sender domain after "@" instead of trusting the display name.',
      'Confirm unexpected payment or password requests through a separate trusted channel.',
      'Treat failed SPF, DKIM, or DMARC results as a serious warning sign.',
    ],
  },
  {
    id: 'website-spoofing',
    title: 'Website spoofing',
    summary: 'Cloned sign-in portals designed to look identical to legitimate services.',
    explanation:
      'Spoofed websites copy logos, layouts, and colors from familiar banks or cloud portals. Even when protected by an HTTPS padlock, they capture usernames, passwords, and one-time codes entered by visitors.',
    tips: [
      'Read the root domain directly to the left of the ending (.com, .org, .net) before signing in.',
      'Use a password manager—it will refuse to autofill credentials on a mismatched domain.',
      'Bookmark frequently visited banking and work portals instead of following email links.',
    ],
  },
  {
    id: 'url-manipulation',
    title: 'URL manipulation',
    summary: 'Disguised links using redirects, shorteners, extra subdomains, or "@" syntax.',
    explanation:
      'Attack links often place a familiar brand in a subdomain (brand.com.verify.example.net), hide behind URL shorteners, or place trusted text before "@" so readers misidentify the true destination host.',
    tips: [
      'Remember that browsers navigate to the host after "@" when credential syntax appears.',
      'Check query parameters for embedded redirect links before opening.',
      'Inspect shortened URLs carefully or paste them into a safe URL checker first.',
    ],
  },
  {
    id: 'domain-impersonation',
    title: 'Domain impersonation',
    summary: 'Typosquatted and punycode lookalike domains mimicking real brands.',
    explanation:
      'By swapping visually similar characters (like "1" for "l", "rn" for "m", or non-Latin homoglyphs encoded with xn-- punycode), attackers register domains that look convincing at a glance.',
    tips: [
      'Watch closely for extra hyphens, swapped digits, or unusual top-level domains.',
      'Pay special attention to domains starting with "xn--" (internationalized punycode).',
      'Compare the exact spelling against an official invoice or previous verified email.',
    ],
  },
  {
    id: 'social-engineering',
    title: 'Social engineering',
    summary: 'Psychological tactics built around urgency, authority, fear, or curiosity.',
    explanation:
      'Rather than breaking software, social engineers manipulate human habits—posing as executives requesting urgent gift cards, threatening sudden account closure, or promising unexpected refunds.',
    tips: [
      'Pause whenever a message pressures you to bypass normal verification steps.',
      'Remember that urgency alone is not proof of phishing, but urgency plus unusual requests is.',
      'Verify executive or finance requests verbally using a known phone number.',
    ],
  },
  {
    id: 'malicious-attachments',
    title: 'Malicious attachments',
    summary: 'Invoices, archives, or documents carrying malware or embedded phishing forms.',
    explanation:
      'Attachments such as .zip archives, macro-enabled Office files, .html sign-in forms, or executable installers are frequently delivered as fake receipts, resumes, or shipping manifests.',
    tips: [
      'Be cautious with unexpected .zip, .iso, .exe, .js, .html, or macro-enabled documents.',
      'Double-check disguised double extensions like "invoice.pdf.exe".',
      'Confirm directly with the sender if you were not expecting an attachment.',
    ],
  },
  {
    id: 'smishing',
    title: 'Smishing (SMS phishing)',
    summary: 'Text messages pushing urgent delivery fees, toll notices, or bank alerts.',
    explanation:
      'Because mobile screens hide full URL details, SMS phishing attacks rely on brief alerts with shortened links claiming a package is held or a debit card is locked.',
    tips: [
      'Open the official carrier or bank app directly instead of tapping links in texts.',
      'Never reply with one-time verification codes to an unexpected SMS.',
      'Report suspicious texts to your carrier and delete the message.',
    ],
  },
  {
    id: 'vishing',
    title: 'Vishing (Voice phishing)',
    summary: 'Phone calls impersonating IT support, banks, or government agencies.',
    explanation:
      'Callers may spoof caller ID numbers and use background noise or fear tactics to convince victims to read MFA codes, install remote-access software, or move funds.',
    tips: [
      'Hang up and call back using the official number on the back of your card or website.',
      'No legitimate support team asks you to read out password reset or MFA codes.',
      'Refuse requests to install unexpected remote-control apps during unsolicited calls.',
    ],
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const HOME_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'If a browser loads https://example.com@portal-check.example.net/login, which host actually receives your request?',
    options: [
      'example.com',
      'portal-check.example.net',
      'Both domains split the connection equally',
      'Neither — HTTPS blocks the "@" character automatically',
    ],
    correctIndex: 1,
    explanation:
      'In URL syntax, everything before "@" is treated as optional user credentials. The real destination domain is the host immediately after "@" (portal-check.example.net).',
  },
  {
    id: 'q2',
    question: 'What does an HTTPS padlock next to a website address guarantee?',
    options: [
      'The website is owned by a verified, trustworthy company',
      'The page has been scanned and cleared of phishing forms',
      'The connection between your browser and that server is encrypted',
      'The site cannot redirect you to another server',
    ],
    correctIndex: 2,
    explanation:
      'HTTPS encrypts traffic in transit, which protects against eavesdropping—but attackers can easily obtain free HTTPS certificates for phishing sites. Always inspect the domain name itself.',
  },
  {
    id: 'q3',
    question: 'An email uses urgent language ("Please review this today"). Should it automatically be classified as phishing?',
    options: [
      'Yes, legitimate companies never write urgent emails',
      'No — urgency must be evaluated alongside sender, header, link, and context clues',
      'Yes, unless it contains at least one PDF attachment',
      'Only if it is sent after 5 PM',
    ],
    correctIndex: 1,
    explanation:
      'Legitimate security notifications, flight changes, and billing reminders can sound urgent. Phishing assessment looks for combined evidence such as mismatched senders, deceptive links, or failed authentication.',
  },
  {
    id: 'q4',
    question: 'You receive an unexpected email asking you to download "wire_receipt.pdf.exe" or an unsolicited .zip archive. What is the safest action?',
    options: [
      'Open it quickly to check whether the charge is real',
      'Forward it to coworkers to ask if they recognize it',
      'Do not open it; verify the request independently with the sender through a trusted channel',
      'Temporarily disable antivirus software if it warns you',
    ],
    correctIndex: 2,
    explanation:
      'Executable files disguised with double extensions and unexpected archives are common malware carriers. Always confirm through a separate verified channel without opening the attachment.',
  },
  {
    id: 'q5',
    question: 'Which email header result gives the strongest warning that a message may not come from the domain it claims?',
    options: [
      'The email contains a plain-text footer',
      'SPF, DKIM, and DMARC checks report "fail" while Reply-To points to an unrelated domain',
      'The message was sent on a weekend morning',
      'The sender included a customer support phone number',
    ],
    correctIndex: 1,
    explanation:
      'Failed SPF, DKIM, and DMARC authentication paired with a mismatched Reply-To domain strongly indicates sender spoofing.',
  },
  {
    id: 'q6',
    question: 'What is the safest habit if you suspect a text or email about your bank account is real, but are unsure?',
    options: [
      'Click the link inside the message to check the website design',
      'Reply asking the sender to confirm their employee ID',
      'Close the message and open your bank app or type the official domain directly in your browser',
      'Read out your one-time MFA code when they call back',
    ],
    correctIndex: 2,
    explanation:
      'Navigating independently via a saved bookmark, official app, or known phone number bypasses any spoofed link or forged reply address completely.',
  },
];

export interface ShowcaseFeature {
  id: string;
  title: string;
  description: string;
  detail: string;
  targetRoute: string;
  actionLabel: string;
}

export const SHOWCASE_FEATURES: ShowcaseFeature[] = [
  {
    id: 'email-analysis',
    title: 'AI-assisted email analysis',
    description: 'Inspect headers, sender domains, HTML link mismatches, attachments, and social engineering cues.',
    detail: 'Paste raw messages or upload .eml, .txt, .msg, or .log files to generate structured findings, plain-language explanations, and recommended actions.',
    targetRoute: '/app/email-scanner',
    actionLabel: 'Open Email Scanner',
  },
  {
    id: 'url-detection',
    title: 'Suspicious URL detection',
    description: 'Spot punycode lookalikes, "@" credential tricks, raw IPs, shorteners, and redirect parameters.',
    detail: 'Static client-side inspection parses URLs safely without ever opening, fetching, or redirecting your browser to untrusted addresses.',
    targetRoute: '/app/url-checker',
    actionLabel: 'Open URL Checker',
  },
  {
    id: 'risk-scoring',
    title: 'Risk scoring',
    description: 'Transparent 0–100 score built from weighted indicators instead of black-box labels.',
    detail: 'Every rule that contributes points is itemized with severity, evidence snippet, and a clear explanation so you can judge the result yourself.',
    targetRoute: '/app/email-scanner',
    actionLabel: 'Try Scoring Tools',
  },
  {
    id: 'threat-indicators',
    title: 'Threat intelligence indicators',
    description: 'Structured checks covering brand lookalikes, SPF/DKIM/DMARC alignment, and abused TLDs.',
    detail: 'Combines domain heuristics, authentication header inspection, and deceptive parameter checks to surface concrete phishing signals.',
    targetRoute: '/app/url-checker',
    actionLabel: 'Inspect Indicators',
  },
  {
    id: 'history',
    title: 'Analysis history',
    description: 'Searchable, filterable log of every saved email and URL scan inside your workspace.',
    detail: 'Reopen any past scan to review its full findings, ask follow-up questions in the assistant, or delete records anytime.',
    targetRoute: '/app/history',
    actionLabel: 'View History',
  },
  {
    id: 'analytics',
    title: 'Security analytics',
    description: 'Track scan volume, average risk scores, high-risk detections, and phishing ratios over time.',
    detail: 'Calculated directly from your saved local records with 7-day, 30-day, 90-day, and all-time filter windows.',
    targetRoute: '/app/analytics',
    actionLabel: 'Open Analytics',
  },
  {
    id: 'assistant',
    title: 'AI cybersecurity assistant',
    description: 'Guided explanations for headers, deceptive links, HTTPS myths, and incident response steps.',
    detail: 'Attach any saved scan from history to review its specific findings in plain English without leaving your browser.',
    targetRoute: '/app/assistant',
    actionLabel: 'Open Assistant',
  },
  {
    id: 'reports',
    title: 'Portable analysis reports',
    description: 'Review print-ready scan summaries and export full workspace backups as JSON anytime.',
    detail: 'Save individual report views to PDF using your browser print dialog or download a complete backup from Settings and Admin.',
    targetRoute: '/app/settings',
    actionLabel: 'Open Settings & Export',
  },
];

export interface SecurityTip {
  id: string;
  category: string;
  tip: string;
  detail: string;
}

export const SECURITY_TIPS: SecurityTip[] = [
  {
    id: 'tip-1',
    category: 'Credential Hygiene',
    tip: 'Never enter credentials through unexpected email links.',
    detail: 'Always navigate to banking, email, and work accounts through a trusted bookmark or by typing the official address yourself.',
  },
  {
    id: 'tip-2',
    category: 'Sender Verification',
    tip: 'Verify the sender domain after "@" before trusting a message.',
    detail: 'Display names can be set to anything. Look at the actual email domain and confirm Reply-To matches.',
  },
  {
    id: 'tip-3',
    category: 'Web Safety',
    tip: 'HTTPS does not guarantee website legitimacy.',
    detail: 'The padlock only confirms encrypted transit. Phishing portals routinely use valid HTTPS certificates.',
  },
  {
    id: 'tip-4',
    category: 'Attachments',
    tip: 'Avoid downloading unexpected attachments or archives.',
    detail: 'Unexpected .zip, .html, .iso, or macro-enabled documents should always be verified with the sender first.',
  },
  {
    id: 'tip-5',
    category: 'Account Protection',
    tip: 'Enable multifactor authentication on critical accounts.',
    detail: 'App-based authenticators or hardware security keys add a strong barrier even if a password is exposed.',
  },
  {
    id: 'tip-6',
    category: 'Browser Habits',
    tip: 'Check for deceptive "@" syntax and deep subdomains in links.',
    detail: 'Focus on the domain immediately before the final ending (.com, .org, .net) to avoid lookalike traps.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const HOME_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What is phishing?',
    answer:
      'Phishing is a social engineering attack where scammers imitate trusted companies, banks, coworkers, or websites via email, text, or phone calls to trick people into sharing passwords, financial details, MFA codes, or opening malicious attachments.',
  },
  {
    id: 'faq-2',
    question: 'How does PhishGuard AI work?',
    answer:
      'PhishGuard AI inspects submitted emails and URLs locally inside your browser using structured rules: sender and Reply-To comparison, SPF/DKIM/DMARC header checks, lookalike domain detection, URL syntax inspection, redirect parameter flags, and attachment risk cues. Every score breaks down into readable findings and recommended actions.',
  },
  {
    id: 'faq-3',
    question: 'Can HTTPS websites be malicious?',
    answer:
      'Yes. HTTPS encrypts data traveling between your browser and the server, which prevents eavesdropping, but it does not prove a website belongs to a legitimate brand. Many phishing pages obtain free HTTPS certificates. Always verify the exact domain name before entering information.',
  },
  {
    id: 'faq-4',
    question: 'How accurate are phishing detection results?',
    answer:
      'Heuristic scanning catches many common spoofing, lookalike, and deceptive link indicators reliably, but no automated detector catches every novel threat or eliminates false positives. Treat scores as structured evidence alongside your own judgment and independent verification.',
  },
  {
    id: 'faq-5',
    question: 'What does a risk score mean?',
    answer:
      'Scores run from 0 to 100 based on the combined weight of detected indicators: 0–24 indicates Low Risk (no major warnings triggered), 25–49 Moderate Risk (verify context carefully), 50–74 High Risk (multiple suspicious indicators), and 75–100 Critical Risk (strong phishing signals—do not interact).',
  },
  {
    id: 'faq-6',
    question: 'Is my submitted email stored?',
    answer:
      'Homepage demonstrations run in temporary memory and are not saved automatically. When you sign in and use the full Email Scanner or URL Checker, scan records are saved strictly inside your browser\'s localStorage—nothing is transmitted to external servers or third-party databases.',
  },
  {
    id: 'faq-7',
    question: 'Does PhishGuard AI guarantee protection?',
    answer:
      'No tool can guarantee 100% protection against every phishing attack. PhishGuard AI is built to help you spot warning signs, inspect links safely without opening them, and learn stronger verification habits.',
  },
];
