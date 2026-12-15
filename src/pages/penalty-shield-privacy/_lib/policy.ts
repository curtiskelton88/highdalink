// Penalty Shield extension privacy policy, kept as data so the page maps it without duplicate markup
export type PolicyItem = { label?: string; text: string };
export type PolicyBlock = { heading?: string; intro?: string; items?: PolicyItem[] };
export type PolicySection = { title: string; blocks: PolicyBlock[] };

export const POLICY_META = {
  title: "Privacy Policy for Penalty Shield Extension",
  lastUpdated: "December 15, 2026",
  extension: "Penalty Shield - Google Penalty Detector & SEO Guardian",
  developer: "HighDALink",
};

export const POLICY_SECTIONS: PolicySection[] = [
  {
    title: "Information We Collect",
    blocks: [
      {
        heading: "Data Collection",
        intro: "Penalty Shield collects minimal data necessary for functionality:",
        items: [
          { label: "Website URLs", text: "Only URLs you explicitly choose to monitor" },
          { label: "Extension Settings", text: "Your preferences and subscription status" },
          { label: "Usage Statistics", text: "Anonymous analytics to improve functionality (optional)" },
          { label: "Risk Analysis Results", text: "SEO health scores and penalty assessments" },
        ],
      },
      {
        heading: "Data We DO NOT Collect",
        items: [
          { text: "Personal browsing history" },
          { text: "Personal identification information" },
          { text: "Login credentials or passwords" },
          { text: "Credit card information (handled securely by PayPal)" },
          { text: "Content of web pages beyond SEO analysis" },
        ],
      },
    ],
  },
  {
    title: "How We Use Information",
    blocks: [
      {
        heading: "Primary Uses",
        items: [
          { label: "SEO Analysis", text: "Assess penalty risks for monitored websites" },
          { label: "Service Provision", text: "Deliver penalty alerts and monitoring services" },
          { label: "Subscription Management", text: "Process payments via PayPal" },
          { label: "Feature Improvement", text: "Enhance extension functionality" },
        ],
      },
      {
        heading: "Data Storage",
        items: [
          { label: "Local Storage", text: "Settings and preferences stored locally in your browser" },
          { label: "No Cloud Storage", text: "We do not store your personal data on external servers" },
          { label: "Chrome Sync", text: "Uses Chrome's built-in sync for settings (optional)" },
        ],
      },
    ],
  },
  {
    title: "Information Sharing",
    blocks: [
      {
        heading: "Third-Party Sharing",
        items: [
          { label: "PayPal", text: "Payment processing only (subscription management)" },
          { label: "No Data Sales", text: "We never sell personal information to third parties" },
          { label: "No Marketing Lists", text: "Your data is not shared for marketing purposes" },
        ],
      },
      {
        heading: "Legal Compliance",
        intro: "We may disclose information when required by law or to protect our rights.",
      },
    ],
  },
  {
    title: "Data Security",
    blocks: [
      {
        heading: "Protection Measures",
        items: [
          { label: "Local Processing", text: "Analysis performed locally in your browser" },
          { label: "Encrypted Storage", text: "Sensitive data encrypted using browser security" },
          { label: "Secure Connections", text: "All external communications use HTTPS" },
          { label: "Limited Permissions", text: "Extension requests minimal browser permissions" },
        ],
      },
    ],
  },
  {
    title: "Your Privacy Rights",
    blocks: [
      {
        heading: "Control Options",
        items: [
          { label: "Opt-Out", text: "Disable analytics in extension settings" },
          { label: "Data Deletion", text: "Uninstall extension to remove all local data" },
          { label: "Settings Control", text: "Modify privacy preferences anytime" },
          { label: "Subscription Cancellation", text: "Cancel through PayPal without penalty" },
        ],
      },
      {
        heading: "Data Retention",
        items: [
          { label: "Settings Data", text: "Retained until extension removal" },
          { label: "Analysis Results", text: "Stored locally based on your retention settings" },
          { label: "Usage Analytics", text: "Anonymous data retained for service improvement" },
        ],
      },
    ],
  },
  {
    title: "Permissions Explained",
    blocks: [
      {
        heading: "Required Permissions",
        items: [
          { label: "activeTab", text: "Analyze current webpage for SEO health (only when requested)" },
          { label: "storage", text: "Save your settings and preferences locally" },
          { label: "alarms", text: "Schedule periodic monitoring checks" },
          { label: "notifications", text: "Show penalty alerts and updates" },
        ],
      },
      {
        heading: "Why These Permissions",
        intro:
          "Each permission serves a specific function essential for penalty detection and monitoring services.",
      },
    ],
  },
  {
    title: "Children's Privacy",
    blocks: [
      {
        intro:
          "This extension is not intended for children under 13. We do not knowingly collect information from children.",
      },
    ],
  },
  {
    title: "International Users",
    blocks: [
      {
        intro:
          "This privacy policy applies to all users regardless of location. Data processing complies with applicable privacy laws including GDPR and CCPA.",
      },
    ],
  },
  {
    title: "Changes to Privacy Policy",
    blocks: [
      {
        intro:
          "We may update this policy periodically. Continued use of the extension constitutes acceptance of any changes.",
      },
    ],
  },
];

export const POLICY_SUMMARY =
  "Penalty Shield prioritizes your privacy by processing data locally, requesting minimal permissions, and never selling personal information. Your SEO monitoring data stays private and secure.";
