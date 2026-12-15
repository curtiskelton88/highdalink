import {
  BadgeCheck,
  Ban,
  Crown,
  Eye,
  Gauge,
  Handshake,
  Lock,
  Mail,
  PenTool,
  RefreshCcw,
  Search,
  ShieldCheck,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export const ELITE_REASONS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Crown,
    title: "A DR90+ floor, not a range",
    body: "Most providers sell a spread of DR30 to DR70 sites. We only place on publications with a Domain Rating or Domain Authority of 90 or higher, the top 1% of the web.",
  },
  {
    icon: PenTool,
    title: "Native US and UK journalists",
    body: "Every article is researched and written by a vetted native English writer with real bylines. Never AI, never spun, never outsourced to content mills.",
  },
  {
    icon: Lock,
    title: "Permanent do-follow links",
    body: "Your link sits inside a real editorial article. No rentals, no expiring placements, no recurring fee to keep it live.",
  },
  {
    icon: Gauge,
    title: "One link, one price",
    body: "Start with a single placement from $499. No retainer to unlock, no minimum order, no hidden placement fees.",
  },
  {
    icon: Eye,
    title: "Full transparency",
    body: "Track every stage in your dashboard, from writer assigned to published, then get the live URL and an authority metrics report.",
  },
  {
    icon: ShieldCheck,
    title: "Backed by a written guarantee",
    body: "Authority, permanence and human writing are guaranteed. If we miss, we replace the placement at no cost.",
  },
];

export const COMPETITORS = ["Highdalink", "Respona", "uSERP.io", "LinkBuilder.io"] as const;

export type CellValue = { mark: "yes" | "partial" | "no"; note: string };

// Competitor notes are general and based on public information; keep wording neutral
export const COMPARISON: { feature: string; values: [CellValue, CellValue, CellValue, CellValue] }[] = [
  {
    feature: "Every placement on a DR90+ / DA90+ site",
    values: [
      { mark: "yes", note: "Guaranteed" },
      { mark: "no", note: "You choose the sites" },
      { mark: "partial", note: "Varies by campaign" },
      { mark: "partial", note: "Mixed DR range" },
    ],
  },
  {
    feature: "Done-for-you editorial placement",
    values: [
      { mark: "yes", note: "Brief to live link" },
      { mark: "no", note: "Do-it-yourself outreach software" },
      { mark: "yes", note: "Agency service" },
      { mark: "yes", note: "Agency service" },
    ],
  },
  {
    feature: "Native US/UK human writers, zero AI",
    values: [
      { mark: "yes", note: "Always" },
      { mark: "no", note: "You write the content" },
      { mark: "partial", note: "Not stated per link" },
      { mark: "partial", note: "Not stated per link" },
    ],
  },
  {
    feature: "Buy a single link, no retainer",
    values: [
      { mark: "yes", note: "From $499" },
      { mark: "no", note: "Monthly subscription" },
      { mark: "no", note: "Monthly retainers" },
      { mark: "partial", note: "Plan based" },
    ],
  },
  {
    feature: "Fixed pricing published upfront",
    values: [
      { mark: "yes", note: "On our pricing page" },
      { mark: "yes", note: "Software plans" },
      { mark: "no", note: "Custom quote" },
      { mark: "partial", note: "Quote on request" },
    ],
  },
  {
    feature: "Live stage-by-stage order tracking",
    values: [
      { mark: "yes", note: "Client dashboard" },
      { mark: "partial", note: "Campaign analytics" },
      { mark: "partial", note: "Periodic reports" },
      { mark: "partial", note: "Periodic reports" },
    ],
  },
  {
    feature: "Free replacement if a link is removed",
    values: [
      { mark: "yes", note: "Written guarantee" },
      { mark: "no", note: "Not applicable" },
      { mark: "partial", note: "Varies" },
      { mark: "partial", note: "Varies" },
    ],
  },
];

export const ETHICAL_POINTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Ban,
    title: "Bought placements break Google's rules",
    body: "Google's spam policies treat links bought to pass ranking value as link schemes. They can trigger manual actions that wipe out years of SEO work.",
  },
  {
    icon: Search,
    title: "Paid links are easy to spot",
    body: "Sites that sell placements leave footprints: 'sponsored' labels, link-selling pages and outbound links to unrelated niches. Search engines discount them, so they carry little value.",
  },
  {
    icon: Handshake,
    title: "We earn the link on merit",
    body: "Our writers pitch genuinely useful stories that editors want to run. Your link is included because it supports the article, which is why it stays permanent and do-follow.",
  },
];

export const GUARANTEES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: BadgeCheck,
    title: "Authority Guarantee",
    body: "Your article goes live on a publication with a DR or DA of 90 or higher at the time of publishing. If it doesn't, we replace it free.",
  },
  {
    icon: Lock,
    title: "Permanent Link Guarantee",
    body: "If your link is removed or switched to nofollow, we secure a replacement placement of equal authority at no cost.",
  },
  {
    icon: PenTool,
    title: "Human-Written Guarantee",
    body: "Every word is written by a native US or UK writer. If any part of your article is AI-generated, we rewrite and re-place it free.",
  },
];

export const NOT_GUARANTEED: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: TrendingUp,
    title: "Traffic Guarantees",
    body: "Traffic depends on your content, seasonality, competition and demand in your market. No honest provider can promise a set number of visitors from a backlink.",
  },
  {
    icon: Search,
    title: "Ranking Guarantees",
    body: "Google uses hundreds of ranking signals and changes its algorithm constantly. Anyone guaranteeing a #1 position is guessing or using risky tactics. We guarantee the quality of the link, not Google's decisions.",
  },
];

export const CLAIM_STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Mail,
    title: "Email us",
    body: "Send your order details and the live article URL to info@highdalink.com with the subject 'Guarantee claim'.",
  },
  {
    icon: Search,
    title: "We verify",
    body: "Our team checks the link status and authority metrics and replies within 48-72 hours.",
  },
  {
    icon: RefreshCcw,
    title: "We make it right",
    body: "If your claim is covered, we secure a replacement placement at no cost, tracked in your dashboard.",
  },
];
