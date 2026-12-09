"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "./lib/supabase";

type Team = {
  id: number;
  name: string;
  logo_url: string | null;
};

type Match = {
  week: number;
  a: number;
  ga: number | null;
  gb: number | null;
  b: number;
};

type Standing = {
  id: number;
  name: string;
  logo_url: string | null;
  pl: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
};

export default function Home() {
  const [week, setWeek] = useState(1);
  const [teamList, setTeamList] = useState<Team[]>([]);
  const [matchList, setMatchList] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataMessage, setDataMessage] = useState("กำลังโหลดข้อมูลจาก Supabase...");

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadLeagueData() {
      const [teamsResult, matchesResult] = await Promise.all([
        supabase
          .from("teams")
          .select("id, name, logo_url")
          .order("id", { ascending: true }),
        supabase
          .from("matches")
          .select("matchday, home_team_id, away_team_id, home_score, away_score")
          .order("matchday", { ascending: true })
          .order("id", { ascending: true }),
      ]);

      if (!active) return;

      if (teamsResult.error) {
        console.error("โหลดทีมไม่สำเร็จ:", teamsResult.error.message);
      } else {
        setTeamList((teamsResult.data ?? []).map((team) => ({
          id: Number(team.id),
          name: String(team.name),
          logo_url: team.logo_url ? String(team.logo_url) : null,
        })));
      }

      if (matchesResult.error) {
        console.error("โหลดการแข่งขันไม่สำเร็จ:", matchesResult.error.message);
        setDataMessage("โหลดข้อมูลการแข่งขันไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อ");
      } else {
        setMatchList((matchesResult.data ?? []).map((match) => ({
          week: Number(match.matchday),
          a: Number(match.home_team_id),
          ga: match.home_score === null ? null : Number(match.home_score),
          gb: match.away_score === null ? null : Number(match.away_score),
          b: Number(match.away_team_id),
        })));
        setDataMessage("เชื่อมต่อ Supabase แล้ว · อัปเดตข้อมูลอัตโนมัติทุก 10 วินาที");
      }

      setLoading(false);
    }

    loadLeagueData().catch((error: unknown) => {
      console.error("เกิดข้อผิดพลาดในการโหลดข้อมูล:", error);
      if (active) {
        setDataMessage("เกิดข้อผิดพลาดในการเชื่อมต่อ Supabase");
        setLoading(false);
      }
    });

    const timer = window.setInterval(() => {
      loadLeagueData().catch((error: unknown) => {
        console.error("รีเฟรชข้อมูลไม่สำเร็จ:", error);
      });
    }, 10000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const standings = useMemo<Standing[]>(() => {
    const stats: Standing[] = teamList.map((team) => ({
      id: team.id,
      name: team.name,
      logo_url: team.logo_url,
      pl: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0,
    }));

    const byId = new Map(stats.map((team) => [team.id, team]));
    matchList.forEach((match) => {
      if (match.ga === null || match.gb === null) return;
      const home = byId.get(match.a);
      const away = byId.get(match.b);
      if (!home || !away) return;

      home.pl += 1;
      away.pl += 1;
      home.gf += match.ga;
      home.ga += match.gb;
      away.gf += match.gb;
      away.ga += match.ga;

      if (match.ga > match.gb) {
        home.w += 1; away.l += 1; home.pts += 3;
      } else if (match.ga < match.gb) {
        away.w += 1; home.l += 1; away.pts += 3;
      } else {
        home.d += 1; away.d += 1; home.pts += 1; away.pts += 1;
      }
    });

    return stats
      .map((team) => ({ ...team, gd: team.gf - team.ga }))
      .sort((a, b) =>
        b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || a.id - b.id
      );
  }, [teamList, matchList]);

  const weekMatches = matchList.filter((match) => match.week === week);
  const teamById = useMemo(
    () => new Map(teamList.map((team) => [team.id, team])),
    [teamList]
  );

  function logoFor(teamId: number) {
    return teamById.get(teamId)?.logo_url || `/logos/${teamId}.webp`;
  }

  return (
    <main className="min-h-screen bg-[#07150f] text-white">
      <header className="border-b border-white/10 bg-[#0b2117]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <div>
            <div className="text-3xl font-black tracking-wider text-lime-400">
              TOP SOCCER
            </div>
            <div className="mt-1 text-xs tracking-[0.3em] text-gray-400">
              FOOTBALL LEAGUE
            </div>
          </div>
          <div className="rounded-full border border-lime-400/40 px-4 py-2 text-sm text-lime-400">
            SEASON 2026
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-[#163d29] to-[#10251a] p-8">
          <div className="text-sm font-semibold tracking-widest text-lime-400">
            LEAGUE TABLE
          </div>
          <h1 className="mt-3 text-3xl font-black md:text-5xl">
            ตารางคะแนนฟุตบอล
          </h1>
          <p className="mt-3 text-gray-300">
            การแข่งขัน 14 ทีม · 13 สัปดาห์ · 91 แมตช์
          </p>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold">ตารางคะแนน</h2>
          <span className="rounded-lg bg-lime-400/10 px-4 py-2 text-sm text-lime-400">
            คำนวณจากผลการแข่งขันที่กรอกแล้ว
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#10251a]">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[#193b29] text-gray-300">
              <tr>
                {["อันดับ", "ทีม", "PL", "W", "D", "L", "GF", "GA", "GD", "PTS"].map((heading) => (
                  <th key={heading} className="px-3 py-4 text-center">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {standings.map((team, index) => (
                <tr key={team.id} className="border-t border-white/5 hover:bg-white/5">
                  <td className="px-3 py-3 text-center font-bold text-lime-400">
                    {index + 1}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex min-w-[260px] items-center gap-3 font-semibold">
                      <img
                        src={logoFor(team.id)}
                        alt={team.name}
                        className="h-9 w-9 object-contain"
                      />
                      <span>{team.name}</span>
                    </div>
                  </td>
                  {[team.pl, team.w, team.d, team.l, team.gf, team.ga, team.gd, team.pts].map((value, index) => (
                    <td key={index} className="px-3 py-3 text-center">{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">โปรแกรมการแข่งขัน</h2>
              <p className="mt-1 text-sm text-gray-400">
                เลือกสัปดาห์เพื่อดูคู่แข่งขันทั้ง 7 คู่
              </p>
            </div>

            <select
              value={week}
              onChange={(event) => setWeek(Number(event.target.value))}
              className="rounded-lg border border-white/10 bg-[#193b29] px-4 py-3 text-white outline-none focus:border-lime-400"
            >
              {Array.from({ length: 13 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  Week {index + 1}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#10251a] p-4 md:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-lime-400">WEEK {week}</h3>
              <span className="text-xs text-gray-400">
                {weekMatches.length} คู่แข่งขัน
              </span>
            </div>

            <div className="space-y-3">
              {weekMatches.map((match, index) => {
                const teamA = teamById.get(match.a)?.name ?? `ทีม ${match.a}`;
                const teamB = teamById.get(match.b)?.name ?? `ทีม ${match.b}`;
                const hasScore = match.ga !== null && match.gb !== null;

                return (
                  <div
                    key={`${match.week}-${index}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-lg bg-white/5 p-3 md:gap-4 md:p-4"
                  >
                    <div className="flex min-w-0 items-center justify-end gap-2">
                      <span className="text-right text-xs font-semibold md:text-sm">
                        {teamA}
                      </span>
                      <img
                        src={logoFor(match.a)}
                        alt={teamA}
                        className="h-9 w-9 shrink-0 object-contain md:h-11 md:w-11"
                      />
                    </div>

                    <div className="whitespace-nowrap rounded-lg bg-black/30 px-3 py-2 text-sm font-black text-lime-400 md:px-5 md:text-lg">
                      {hasScore ? `${match.ga} - ${match.gb}` : "VS"}
                    </div>

                    <div className="flex min-w-0 items-center gap-2">
                      <img
                        src={logoFor(match.b)}
                        alt={teamB}
                        className="h-9 w-9 shrink-0 object-contain md:h-11 md:w-11"
                      />
                      <span className="text-xs font-semibold md:text-sm">
                        {teamB}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-sm text-gray-500">
          TOP SOCCER · FOOTBALL LEAGUE
        </footer>
      </section>
    </main>
  );
}
