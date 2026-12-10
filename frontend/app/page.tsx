import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FeatureStrip from "@/components/FeatureStrip";
import AdBanner from "@/components/AdBanner";
import LatestNews from "@/components/LatestNews";

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <FeatureStrip />
      <div className="max-w-6xl mx-auto px-4 mb-4">
        <AdBanner ubicacion="inicio_noticias" />
      </div>
      <LatestNews />
    </main>
  );
}