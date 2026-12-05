import dynamic from "next/dynamic";
import Navbar from "@/components/navbar";
import VideoBackground from "@/components/VideoBackground";
import HeroSection from "@/components/HeroSection";
import ManifestoSection from "@/components/ManifestoSection";
import CapabilitiesSection from "@/components/CapabilitiesSection";
import PhotosensitiveWarning from "@/components/PhotosensitiveWarning";
import AboutSection from "@/components/AboutSection";
import LabSection from "@/components/LabSection";
import ProcessSection from "@/components/ProcessSection";
import ReachSection from "@/components/ReachSection";
import Footer from "@/components/Footer";
import StackSection from "@/components/StackSection";
import ScrollTelemetryHUD from "@/components/ScrollTelemetryHUD";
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
        <ScrollTelemetryHUD />
        <VideoBackground />
        <HeroSection />
        <ManifestoSection />
        <CapabilitiesSection />
        <AboutSection />
        <LabSection />
        <ProjectSection />
        <StackSection />
        <ProcessSection />
        <ReachSection />
        <Footer />
        <PhotosensitiveWarning />
      </div>
    </IntroSequenceProvider>
  );
}
