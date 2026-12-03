import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { SearchPageBox } from "@/components/SearchPageBox";

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F2140]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense fallback={null}>
          <SearchPageBox />
        </Suspense>
      </main>
    </div>
  );
}
