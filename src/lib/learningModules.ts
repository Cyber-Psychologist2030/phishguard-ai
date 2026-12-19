export interface LearningSection {
  heading: string;
  body: string;
  example?: string;
}

export interface LearningQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningModuleDefinition {
  id: number;
  slug: string;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  durationMinutes: number;
  points: number;
  summary: string;
  sortOrder: number;
  sections: LearningSection[];
  quiz: LearningQuestion[];
}

export const LEARNING_MODULES: LearningModuleDefinition[] = [
  {
    id: 1,
    slug: 'spotting-sender-spoofing',
    title: 'Spotting Sender Spoofing & Header Clues',
    category: 'Email Security',
    difficulty: 'beginner',
    durationMinutes: 6,
    points: 100,
    summary:
      'Learn how attackers disguise display names, mismatch Reply-To addresses, and fail SPF/DKIM/DMARC authentication checks.',
    sortOrder: 1,
    sections: [
      {
        heading: 'Display names are not identities',
        body: 'Any sender can set their display name to "Microsoft Security" or your CEO\'s full name. Always expand and read the actual email address inside angle brackets before trusting a message.',
        example: 'Microsoft Support <alerts-billing@random-mail-204.xyz>',
      },
      {
        heading: 'Check Reply-To and Return-Path alignment',
        body: 'When a Reply-To header points to a completely different domain—especially a free webmail address on a corporate alert—attackers are trying to capture your reply outside monitored channels.',
      },
      {
        heading: 'Read SPF, DKIM, and DMARC results',
        body: 'Upload raw .eml files to inspect Authentication-Results headers. A value of "spf=fail", "dkim=fail", or "dmarc=fail" indicates the sending server was not authorized to send mail for that domain.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which part of a "From" field is most reliable for verifying who actually sent an email?',
        options: [
          'The bold display name shown at the top',
          'The domain inside the actual email address after @',
          'The company logo attached in the footer',
          'The urgency label in the subject line',
        ],
        correctIndex: 1,
        explanation:
          'Display names and logos are trivially forged. Always verify the exact domain after the @ symbol and authentication headers.',
      },
      {
        id: 'q2',
        question: 'What does "dmarc=fail" in an email header usually indicate?',
        options: [
          'The email contains a large PDF attachment',
          'The message failed domain authentication alignment checks',
          'The recipient inbox is nearly full',
          'The message was encrypted with TLS',
        ],
        correctIndex: 1,
        explanation:
          'DMARC checks whether SPF or DKIM pass and align with the From domain. A fail means the sender may be spoofing that domain.',
      },
      {
        id: 'q3',
        question: 'A bank alert arrives from service@realbank.com, but Reply-To points to realbank.verify@gmail.com. What should you do?',
        options: [
          'Reply with your account number to confirm',
          'Click the link in the email to update Reply-To',
          'Treat it as suspicious and contact the bank directly via its official app or website',
          'Forward it to coworkers to ask if it is real',
        ],
        correctIndex: 2,
        explanation:
          'A legitimate bank will not route verification replies to a personal webmail account. Contact the institution through a trusted channel.',
      },
    ],
  },
  {
    id: 2,
    slug: 'lookalike-domains-and-urls',
    title: 'Decoding Lookalike Domains & Safe Link Inspection',
    category: 'URL Security',
    difficulty: 'beginner',
    durationMinutes: 7,
    points: 120,
    summary:
      'Recognize typosquatting, deceptive subdomains, punycode homographs, and open-redirect query parameters without clicking.',
    sortOrder: 2,
    sections: [
      {
        heading: 'Find the true root domain',
        body: 'Read a hostname backwards from the top-level domain (.com, .org, .co.uk). In "login.microsoft.com.account-check.xyz", the actual owner is "account-check.xyz"—not Microsoft.',
        example: 'https://paypal.com.verify-session.top/auth',
      },
      {
        heading: 'Spot visual character substitutions',
        body: 'Attackers swap letters that look alike: "rn" for "m" (rnicrosoft.com), "0" for "o", "1" for "l", or international Unicode characters encoded with "xn--" punycode.',
      },
      {
        heading: 'HTTPS alone does not prove safety',
        body: 'Most modern phishing sites use valid HTTPS padlocks via free automated certificates. HTTPS only encrypts traffic to the server—it does not verify the server is legitimate.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Who actually owns the domain https://apple.com.id-verify-center.click/login ?',
        options: [
          'apple.com',
          'id-verify-center.click',
          'login.apple.com',
          'verify-center.apple.com',
        ],
        correctIndex: 1,
        explanation:
          'The registered domain is always the label directly before the top-level domain (.click). "apple.com" is just a deceptive subdomain.',
      },
      {
        id: 'q2',
        question: 'Does a padlock (HTTPS) icon guarantee a link is safe from phishing?',
        options: [
          'Yes, browsers only issue HTTPS to verified companies',
          'No, HTTPS encrypts transit but phishing sites use it too',
          'Yes, unless the URL uses a shortener',
          'Only if the URL ends with /login',
        ],
        correctIndex: 1,
        explanation:
          'Free certificates make HTTPS effortless for attackers. Always inspect the full domain name regardless of the padlock.',
      },
      {
        id: 'q3',
        question: 'What is a common warning sign of a punycode homograph attack?',
        options: [
          'A hostname starting with xn--',
          'A link pointing to a .gov website',
          'A URL using standard lowercase ASCII letters',
          'A short path like /help',
        ],
        correctIndex: 0,
        explanation:
          'Browsers encode non-ASCII Unicode domains with the "xn--" prefix, which attackers sometimes exploit to mimic Latin letters.',
      },
    ],
  },
  {
    id: 3,
    slug: 'social-engineering-psychology',
    title: 'Social Engineering & Urgency Manipulation',
    category: 'Threat Psychology',
    difficulty: 'intermediate',
    durationMinutes: 8,
    points: 150,
    summary:
      'Identify the emotional triggers attackers rely on—manufactured urgency, fear of account loss, authority bias, and secrecy requests.',
    sortOrder: 3,
    sections: [
      {
        heading: 'Manufactured deadlines bypass critical thinking',
        body: 'Phrases like "Account suspended in 24 hours", "Immediate wire required", or "Final payroll notice" are engineered to rush you into acting before verifying.',
      },
      {
        heading: 'Authority and secrecy combinations',
        body: 'In Business Email Compromise (BEC), an attacker impersonates an executive asking for gift cards or vendor bank changes while insisting "Do not call, I am in a meeting."',
      },
      {
        heading: 'Break the loop with out-of-band verification',
        body: 'Whenever a request involves credentials, payments, or sensitive data, pause and verify using a known phone number or internal chat channel—never the contact info inside the email.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Your manager emails asking you to urgently buy five gift cards and "keep it quiet until the meeting ends." What is this pattern?',
        options: [
          'Standard corporate expense approval',
          'Business Email Compromise / authority impersonation',
          'A harmless IT penetration test you should pay for',
          'Routine multi-factor authentication',
        ],
        correctIndex: 1,
        explanation:
          'Combining urgency, executive authority, unusual payment methods, and secrecy is a textbook executive impersonation scam.',
      },
      {
        id: 'q2',
        question: 'What is the safest way to verify an unexpected payment-change email from a supplier?',
        options: [
          'Reply to the email asking for confirmation',
          'Call the phone number printed inside the email signature',
          'Call the supplier using the verified number already on file in your records',
          'Process a small test transfer right away',
        ],
        correctIndex: 2,
        explanation:
          'Out-of-band verification using previously trusted contact records prevents attackers from controlling both sides of the confirmation.',
      },
    ],
  },
  {
    id: 4,
    slug: 'url-shorteners-and-redirects',
    title: 'Handling URL Shorteners & Open Redirects',
    category: 'URL Security',
    difficulty: 'intermediate',
    durationMinutes: 5,
    points: 120,
    summary:
      'Understand how attackers chain link shorteners and open-redirect parameters to disguise malicious destinations from email filters.',
    sortOrder: 4,
    sections: [
      {
        heading: 'Why attackers love shortened links',
        body: 'Shorteners like bit.ly or tinyurl.com hide the true destination domain, making visual inspection impossible without checking before clicking.',
      },
      {
        heading: 'Open redirect abuse on trusted domains',
        body: 'Sometimes a link begins on a legitimate site but includes parameters like ?redirect=https://evil.example or ?next=... to bounce visitors to a phishing page after clicking.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why should you inspect shortened URLs rather than clicking them blindly?',
        options: [
          'Clicking exposes your IP/browser and may trigger redirects or credential traps',
          'Shortened links never work inside web browsers',
          'URL checkers automatically change your password',
          'Shortened URLs can only be opened on mobile devices',
        ],
        correctIndex: 0,
        explanation:
          'Inspecting shortened URLs before visiting helps reveal suspicious structure without exposing your browser session.',
      },
      {
        id: 'q2',
        question: 'Which query parameter pattern often signals a suspicious redirect?',
        options: [
          '?page=2&sort=asc',
          '?redirect=https://external-login.xyz',
          '?lang=en',
          '?theme=dark',
        ],
        correctIndex: 1,
        explanation:
          'Parameters like redirect=, next=, url=, or continue= containing an external domain can abuse open redirects to send victims to attacker sites.',
      },
    ],
  },
  {
    id: 5,
    slug: 'attachments-and-html-smuggling',
    title: 'Risky Attachments & Credential-Trap Documents',
    category: 'Email Security',
    difficulty: 'advanced',
    durationMinutes: 9,
    points: 180,
    summary:
      'Spot weaponized HTML attachments, macro-enabled Office documents, disk images (.iso), and double-extension filenames.',
    sortOrder: 5,
    sections: [
      {
        heading: 'Double extensions hide real file types',
        body: 'Attackers name files "Invoice_2026.pdf.exe" or "Payroll_Update.doc.html". On systems that hide known extensions, only the harmless ".pdf" may catch your eye at a glance.',
      },
      {
        heading: 'HTML attachments build fake login pages offline',
        body: 'Attached .html or .htm files can render a pixel-accurate Microsoft or Google sign-in screen directly in your local browser, slipping past URL filters entirely.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why are unexpected ".html" email attachments commonly used in modern phishing?',
        options: [
          'They can display fake login forms locally without pointing to an external URL filter',
          'They automatically shrink large PDF files',
          'They are required for all invoice receipts',
          'They encrypt email headers',
        ],
        correctIndex: 0,
        explanation:
          'HTML smuggling and offline login attachments evade simple URL reputation filters by rendering the phishing form locally in the browser.',
      },
      {
        id: 'q2',
        question: 'Which filename shows a classic double-extension disguise?',
        options: [
          'Q4_Budget_Summary.xlsx',
          'Payment_Receipt_0921.pdf',
          'Shipping_Label.pdf.exe',
          'Team_Handbook_v2.docx',
        ],
        correctIndex: 2,
        explanation:
          'The final extension (.exe) determines how the operating system opens the file; ".pdf" is merely part of the name.',
      },
    ],
  },
  {
    id: 6,
    slug: 'incident-response-basics',
    title: 'What To Do After Clicking a Suspicious Link',
    category: 'Incident Response',
    difficulty: 'beginner',
    durationMinutes: 5,
    points: 110,
    summary:
      'Follow a calm, rapid checklist to contain exposure if you accidentally clicked a link or shared credentials.',
    sortOrder: 6,
    sections: [
      {
        heading: 'Disconnect, rotate credentials, and revoke sessions',
        body: 'If you entered a password on a suspect page, immediately change it from a clean device (and anywhere else you reused it) and revoke active sessions in your account security settings.',
      },
      {
        heading: 'Report quickly so others stay protected',
        body: 'Forward the suspicious message to your security team or IT helpdesk without deleting headers so they can block the sender domain and warn teammates.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'You accidentally entered your work password on a fake login page. What is the single most urgent action?',
        options: [
          'Delete the email and wait to see if anything happens',
          'Change your password from a clean device, revoke sessions, and notify IT/security immediately',
          'Restart your Wi-Fi router and ignore alerts',
          'Reply to the attacker asking them to forget your password',
        ],
        correctIndex: 1,
        explanation:
          'Fast credential rotation, session revocation, and reporting drastically limit account takeover damage.',
      },
      {
        id: 'q2',
        question: 'Why should you avoid deleting the phishing email before IT inspects it?',
        options: [
          'IT needs the headers, sender IP, and links to block the campaign for everyone else',
          'Deleting it installs malware on your device',
          'Phishing emails automatically unlock MFA',
          'You might want to click the link later',
        ],
        correctIndex: 0,
        explanation:
          'Preserving the original email headers gives defenders the indicators needed to stop further attacks across the organization.',
      },
    ],
  },
];
