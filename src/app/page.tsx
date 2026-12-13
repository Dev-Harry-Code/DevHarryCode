import dynamic from "next/dynamic";
import Navbar from "@/components/navbar";
import VideoBackground from "@/components/VideoBackground";
import HeroSection from "@/components/HeroSection";
import LiquidPreloader from "@/components/LiquidPreloader";
import Footer from "@/components/Footer";
import ServicesSection from "@/components/ServicesSection";
import BrandOrbitSection from "@/components/BrandOrbitSection";
import ReachSection from "@/components/ReachSection";
import AgencyAboutSection from "@/components/AgencyAboutSection";
import { IntroSequenceProvider } from "@/components/IntroSequenceProvider";

const ProjectSection = dynamic(
  () => import("@/components/ProjectSection"),
  { loading: () => null }
);

export default function Home() {
  return (
    <IntroSequenceProvider>
      <div className="relative min-h-screen bg-black text-white">
        <Navbar />
        <VideoBackground />
        <HeroSection />
        <BrandOrbitSection />
        <AgencyAboutSection />
        <ReachSection />
        <ProjectSection />
        <ServicesSection />
        <Footer />
        <LiquidPreloader />
      </div>
    </IntroSequenceProvider>
  );
}
