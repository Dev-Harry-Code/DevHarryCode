import Navbar from "@/components/navbar";
import VideoBackground from "@/components/VideoBackground";
import HeroSection from "@/components/HeroSection";
import LiquidPreloader from "@/components/LiquidPreloader";
import ServicesSection from "@/components/ServicesSection";
import ProcessSection from "@/components/ProcessSection";
import SelectedWorksSection from "@/components/SelectedWorksSection";
import ContactPage from "@/components/lain-contact/ContactPage";
import "@/components/lain-contact/lain-contact.css";
import Footer from "@/components/Footer";
import BrandOrbitSection from "@/components/BrandOrbitSection";
import ReachSection from "@/components/ReachSection";
import AgencyAboutSection from "@/components/AgencyAboutSection";
import { IntroSequenceProvider } from "@/components/IntroSequenceProvider";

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
        <ServicesSection />
        <ProcessSection />
        <SelectedWorksSection />
        <ContactPage />
        <Footer />
        <LiquidPreloader />
      </div>
    </IntroSequenceProvider>
  );
}
