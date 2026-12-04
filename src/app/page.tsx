import { BuildOnSection } from "@/components/landing/BuildOnSection";
import { DeskNews } from "@/components/landing/DeskNews";
import { Hero } from "@/components/landing/Hero";
import { ProductStack } from "@/components/landing/ProductStack";
import { ResearchFaq } from "@/components/landing/ResearchFaq";
import { ScrollConvictionChart } from "@/components/landing/ScrollConvictionChart";
import { SiteFooter } from "@/components/landing/SiteFooter";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProductStack />
      <ScrollConvictionChart />
      <BuildOnSection />
      <DeskNews />
      <ResearchFaq />
      <SiteFooter />
    </>
  );
}
