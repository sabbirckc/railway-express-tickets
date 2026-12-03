"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  Clock,
  Compass,
  ShieldCheck,
  TrainFront,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TrainSearchBox } from "@/components/TrainSearchBox";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  const router = useRouter();

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#F8FAFC] pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16"
    >
      {/* Subtle architectural dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] opacity-45 [background-size:24px_24px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_55%,transparent_100%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Hero Grid */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#059669] opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-[#059669]" />
              </span>
              <span>Intercity Rail Network &bull; Live Seat Availability</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT }}
              className="mt-6 text-4xl font-semibold tracking-[-0.035em] text-[#0F2140] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]"
            >
              Your Journey Begins With a{" "}
              <span className="text-[#059669]">Better Way</span> to Travel.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_OUT }}
              className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              Discover routes, compare train schedules, and book your tickets effortlessly.
              Your next journey is just a few clicks away.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: EASE_OUT }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Button
                type="button"
                onClick={() => router.push("/search")}
                className="group h-11 rounded-xl bg-[#0F2140] px-5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#16305B] active:scale-[0.98]"
              >
                <span>Search Trains</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>

              <a
                href="#routes"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-[#0F2140] shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
              >
                <Compass className="size-4 text-[#059669]" />
                <span>Explore Routes</span>
              </a>
            </motion.div>

            {/* Minimal Trust Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.34, ease: EASE_OUT }}
              className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200/80 pt-6 text-xs font-medium text-slate-500"
            >
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#059669]" />
                99.4% On-Time Departures
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-[#059669]" />
                Instant Seat Confirmation
              </span>
            </motion.div>
          </div>

          {/* Right Hero Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.14, ease: EASE_OUT }}
            className="relative lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_60px_rgba(15,33,64,0.12)]">
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-slate-100">
                <Image
                  src="/images/hero-train.jpg"
                  alt="Modern intercity passenger train gliding along a scenic viaduct at morning light"
                  fill
                  priority
                  sizes="(min-width: 1024px) 48vw, 100vw"
                  className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0F2140]/65 via-[#0F2140]/20 to-transparent"
                />

                <div className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#0F2140] shadow-sm ring-1 ring-slate-900/5">
                  <Clock className="size-3.5 text-[#059669]" />
                  <span>Departs 07:00 AM</span>
                </div>

                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl bg-white/95 px-4 py-3 shadow-lg ring-1 ring-slate-900/5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-[#0F2140] text-white">
                      <TrainFront className="size-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#0F2140]">
                        Suborno Express 701
                      </p>
                      <p className="text-xs text-slate-500">
                        Dhaka (Kamalapur) &rarr; Chattogram
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#059669]">
                    <span className="size-1.5 rounded-full bg-[#059669]" />
                    On Time
                  </span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Shared Train Search Box */}
        <TrainSearchBox className="mt-10 lg:mt-14" />
      </div>
    </section>
  );
}
