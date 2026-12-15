import SiteFooter from "@/components/site/site-footer.tsx";
import SiteHeader from "@/components/site/site-header.tsx";
import Faq from "./home/_components/faq.tsx";
import FinalCta from "./home/_components/final-cta.tsx";
import Hero from "./home/_components/hero.tsx";
import HowItWorks from "./home/_components/how-it-works.tsx";
import Placements from "./home/_components/placements.tsx";
import Pricing from "./home/_components/pricing.tsx";
import Standards from "./home/_components/standards.tsx";

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <HowItWorks />
        <Placements />
        <Standards />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
