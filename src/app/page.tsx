import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F2140]">
      <Navbar />
      <main>
        <HeroSection />
      </main>
    </div>
  );
}
