import dynamic from "next/dynamic";
import Navbar from "@/components/navbar";
import VideoBackground from "@/components/VideoBackground";
import HeroSection from "@/components/HeroSection";
import LiquidPreloader from "@/components/LiquidPreloader";
import Footer from "@/components/Footer";
import StackSection from "@/components/StackSection";
import { CreativePractice, CreativeContact } from "@/components/CreativeSections";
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
        <ProjectSection />
        <CreativePractice />
        <StackSection />
        <CreativeContact />
        <Footer />
        <LiquidPreloader />
      </div>
    </IntroSequenceProvider>
  );
}
