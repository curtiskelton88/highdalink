import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion.tsx";

const FAQS = [
  {
    q: "What exactly do I get for $499?",
    a: "One permanent, do-follow DR90+ or DA90+ editorial backlink placed inside an original 800+ word article on a high-authority publication. That includes the research, writing by a native US or UK writer, outreach, publication and a report with the live URL and authority metrics.",
  },
  {
    q: "What is a DR90+ or DA90+ editorial backlink?",
    a: "A DR90+ editorial backlink is a do-follow link placed inside genuine editorial content on a site with a Domain Rating (Ahrefs) or Domain Authority (Moz) of 90 or higher. Unlike sponsored posts or PBN links, editorial backlinks sit inside real articles and carry the full ranking authority of the hosting domain — the kind Google treats as genuine votes of confidence.",
  },
  {
    q: "How is this different from a guest post or sponsored post?",
    a: "Sponsored posts are paid placements that publications often tag as nofollow or add a disclosure. Guest posts vary widely in quality and publication authority. Our editorial placements are pitched and accepted on their editorial merit — the writer earns the placement. The result is a permanent, do-follow contextual backlink from a DR90+/DA90+ publication with real organic traffic.",
  },
  {
    q: "How long does a placement take?",
    a: "Most starter placements go live within 10 to 21 business days. Research and editorial review take time, and publications have their own queues. You can track every stage of the process in your campaign dashboard.",
  },
  {
    q: "Are these backlinks really permanent?",
    a: "Yes. The link sits inside genuine editorial content rather than a paid sidebar or link list, so there is nothing to expire or be removed. We never remove links and never charge a recurring fee to keep a placement live.",
  },
  {
    q: "Is any of the writing done by AI?",
    a: "No. Every article is researched and written by a human writer based in the US or UK with real editorial experience. We do not use AI generation, content spinning or paraphrasing tools at any stage of the process.",
  },
  {
    q: "Can I choose my anchor text and target landing page?",
    a: "Yes. You submit your target URLs and preferred anchor text in the brief. Our editors may suggest small adjustments so the link reads naturally to editors and to Google — protecting the placement and maximising link equity.",
  },
  {
    q: "Can I choose the exact publication?",
    a: "You can tell us your preferences and any sites to avoid. Because editorial availability rotates, your writer confirms the specific DR90+/DA90+ target before drafting, so you always know where the piece is going.",
  },
  {
    q: "Do you work in any niche?",
    a: "We cover most business, technology, finance, health, ecommerce and lifestyle niches. We decline gambling, adult and other categories that top-tier publications will not run.",
  },
] as const;

export default function Faq() {
  return (
    <section id="faq" className="border-b border-border/60">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:py-24">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            FAQ
          </p>
          <h2 className="text-balance pt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
            Questions about editorial backlinks, answered plainly
          </h2>
          <p className="pt-4 text-sm text-muted-foreground">
            Everything you need to know about our DR90+/DA90+ editorial link
            building service before you place your first order.
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {FAQS.map((faq, i) => (
            <AccordionItem key={faq.q} value={`item-${i}`}>
              <AccordionTrigger className="cursor-pointer text-left font-[family-name:var(--font-display)] text-base font-semibold">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
