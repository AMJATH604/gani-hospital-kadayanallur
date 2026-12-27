"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Tv, ArrowLeft } from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import type { HmsOpdToken } from "@/lib/hms-db";

export default function TokenBoardPage() {
  const [tokens, setTokens] = useState<HmsOpdToken[]>([]);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/hms/token-board", { cache: "no-store" });
        const data = await res.json();
        if (active && Array.isArray(data.tokens)) {
          setTokens(data.tokens);
        }
      } catch {
        // Keep last state on transient network drop
      }
    };
    load();
    const poll = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(poll);
    };
  }, []);

  // Group by doctor + room
  const roomsMap = new Map<
    string,
    {
      doctorName: string;
      departmentName: string;
      roomLabel: string;
      active: HmsOpdToken | null;
      waiting: HmsOpdToken[];
    }
  >();

  for (const t of tokens) {
    if (!roomsMap.has(t.doctorSlug)) {
      roomsMap.set(t.doctorSlug, {
        doctorName: t.doctorName,
        departmentName: t.departmentName,
        roomLabel: t.roomLabel,
        active: null,
        waiting: [],
      });
    }
    const entry = roomsMap.get(t.doctorSlug)!;
    if (t.status === "in_consultation" && !entry.active) {
      entry.active = t;
    } else if (t.status === "waiting") {
      entry.waiting.push(t);
    }
  }

  const rooms = Array.from(roomsMap.values());
  const activeCalls = rooms
    .filter((r) => r.active)
    .map(
      (r) =>
        `${r.active!.tokenCode} → ${r.roomLabel} (${r.doctorName})  |  டோக்கன் ${r.active!.tokenCode} → அறை ${r.roomLabel}`
    );

  return (
    <div className="min-h-screen bg-[#0B1324] text-white flex flex-col justify-between select-none">
      {/* Top Bar */}
      <header className="bg-gradient-to-r from-[#102654] via-[#1B3B7B] to-[#102654] border-b border-white/10 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <HospitalLogo className="w-10 h-10 shrink-0" />
          <div>
            <h1 className="font-display text-lg sm:text-xl font-bold tracking-wide flex items-center gap-2">
              GANI HOSPITAL — OPD TOKEN BOARD
              <span className="inline-flex items-center gap-1.5 text-[11px] font-heading font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                LIVE
              </span>
            </h1>
            <p className="text-xs text-white/70">
              கனி மருத்துவமனை · கடையநல்லூர் · 24/7 Emergency: 7695858677
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-mono text-lg sm:text-xl font-bold tabular-nums text-white">
              {clock || "--:--:--"}
            </p>
            <p className="text-[11px] text-white/60">Auto-updates every 5s</p>
          </div>
          <Link
            href="/hms"
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-2 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> HMS
          </Link>
        </div>
      </header>

      {/* Main Room Cards Grid */}
      <main className="flex-1 p-6 sm:p-8">
        {rooms.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-20 text-white/60">
            <Tv className="w-12 h-12 mb-3 text-[#E04F5F]" />
            <p className="text-lg font-heading font-semibold text-white">
              Waiting for OPD Queue to Start
            </p>
            <p className="text-sm mt-1">
              Tokens issued in Front Office will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {rooms.map((room) => (
              <div
                key={room.doctorName}
                className="rounded-3xl bg-[#131E36] border border-white/10 p-6 flex flex-col justify-between shadow-2xl"
              >
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <p className="font-heading font-bold text-lg text-white">
                      {room.doctorName}
                    </p>
                    <p className="text-xs text-white/60">{room.departmentName}</p>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider bg-[#1B3B7B] text-white px-3 py-1 rounded-full border border-white/15 shrink-0">
                    {room.roomLabel}
                  </span>
                </div>

                <div className="py-8 text-center">
                  <p className="text-[11px] uppercase tracking-widest text-white/50 mb-2">
                    Now Serving / தற்போதைய டோக்கன்
                  </p>
                  {room.active ? (
                    <>
                      <p className="font-display text-6xl font-bold tracking-wider text-emerald-400 tabular-nums">
                        {room.active.tokenCode}
                      </p>
                      <p className="text-sm text-white/80 mt-2 font-medium">
                        {room.active.patientName}
                      </p>
                    </>
                  ) : (
                    <p className="font-display text-4xl font-bold text-white/30">
                      —
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-white/60">
                    Next:{" "}
                    <strong className="text-[#FF9AA6]">
                      {room.waiting[0] ? room.waiting[0].tokenCode : "None"}
                    </strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-white/80 font-semibold tabular-nums">
                    {room.waiting.length} Waiting
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Bilingual Bottom Ticker */}
      <footer className="bg-[#102654] border-t-2 border-[#E04F5F] px-6 py-3 overflow-hidden">
        <div className="flex items-center gap-4 text-xs sm:text-sm font-medium text-white whitespace-nowrap overflow-x-auto">
          <span className="bg-[#E04F5F] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded shrink-0">
            NOW CALLING
          </span>
          <span>
            {activeCalls.length > 0
              ? activeCalls.join("   •   ")
              : "Welcome to Gani Hospital, Kadayanallur · Please wait for your token number · கனி மருத்துவமனைக்கு நல்வரவு"}
          </span>
        </div>
      </footer>
    </div>
  );
}
