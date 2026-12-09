"use client";

import { useMemo, useState } from "react";

const teams = [
  "ครัวเป็นหนึ่ง X มาโนชน้ำแข็ง",
  "ตาลเตี้ยวอริเออร์",
  "ส.ยิ่งเจริญ",
  "สบิวบิ่ว x จ่าอาร์ตโดรนซิ่ง x ข้าวซอยจงเจริญ",
  "น้องอภิ X ไดโจบุ X Super Hunter",
  "สิงห์ Lotto",
  "TF X นายหมีอาหารตามสั่ง",
  "ห้างทองแม่สายใจ",
  "กิตติคุณ X NG รีไฟแนนซ์ X ชาหน้าบ้าน",
  "น้องดาริน X ณัฐติพล X นัททีฟาร์ม",
  "น้องเจ้าขา",
  "โหนดนราวิชญ์ x อ้วนพ่วงซิ่ง",
  "รวมเพื่อน x น้องจิลจิล",
  "กัมปง บังวัน كمڤوڠ بڠ وان"
];

const allMatches = [
  {
    "week": 1,
    "a": 1,
    "ga": 2,
    "gb": 1,
    "b": 14
  },
  {
    "week": 1,
    "a": 2,
    "ga": 4,
    "gb": 2,
    "b": 13
  },
  {
    "week": 1,
    "a": 3,
    "ga": 0,
    "gb": 0,
    "b": 12
  },
  {
    "week": 1,
    "a": 4,
    "ga": 1,
    "gb": 2,
    "b": 11
  },
  {
    "week": 1,
    "a": 5,
    "ga": 4,
    "gb": 1,
    "b": 10
  },
  {
    "week": 1,
    "a": 6,
    "ga": 3,
    "gb": 3,
    "b": 9
  },
  {
    "week": 1,
    "a": 7,
    "ga": 0,
    "gb": 5,
    "b": 8
  },
  {
    "week": 2,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 13
  },
  {
    "week": 2,
    "a": 14,
    "ga": null,
    "gb": null,
    "b": 12
  },
  {
    "week": 2,
    "a": 2,
    "ga": null,
    "gb": null,
    "b": 11
  },
  {
    "week": 2,
    "a": 3,
    "ga": null,
    "gb": null,
    "b": 10
  },
  {
    "week": 2,
    "a": 4,
    "ga": null,
    "gb": null,
    "b": 9
  },
  {
    "week": 2,
    "a": 5,
    "ga": null,
    "gb": null,
    "b": 8
  },
  {
    "week": 2,
    "a": 6,
    "ga": null,
    "gb": null,
    "b": 7
  },
  {
    "week": 3,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 12
  },
  {
    "week": 3,
    "a": 13,
    "ga": null,
    "gb": null,
    "b": 11
  },
  {
    "week": 3,
    "a": 14,
    "ga": null,
    "gb": null,
    "b": 10
  },
  {
    "week": 3,
    "a": 2,
    "ga": null,
    "gb": null,
    "b": 9
  },
  {
    "week": 3,
    "a": 3,
    "ga": null,
    "gb": null,
    "b": 8
  },
  {
    "week": 3,
    "a": 4,
    "ga": null,
    "gb": null,
    "b": 7
  },
  {
    "week": 3,
    "a": 5,
    "ga": null,
    "gb": null,
    "b": 6
  },
  {
    "week": 4,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 11
  },
  {
    "week": 4,
    "a": 12,
    "ga": null,
    "gb": null,
    "b": 10
  },
  {
    "week": 4,
    "a": 13,
    "ga": null,
    "gb": null,
    "b": 9
  },
  {
    "week": 4,
    "a": 14,
    "ga": null,
    "gb": null,
    "b": 8
  },
  {
    "week": 4,
    "a": 2,
    "ga": null,
    "gb": null,
    "b": 7
  },
  {
    "week": 4,
    "a": 3,
    "ga": null,
    "gb": null,
    "b": 6
  },
  {
    "week": 4,
    "a": 4,
    "ga": null,
    "gb": null,
    "b": 5
  },
  {
    "week": 5,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 10
  },
  {
    "week": 5,
    "a": 11,
    "ga": null,
    "gb": null,
    "b": 9
  },
  {
    "week": 5,
    "a": 12,
    "ga": null,
    "gb": null,
    "b": 8
  },
  {
    "week": 5,
    "a": 13,
    "ga": null,
    "gb": null,
    "b": 7
  },
  {
    "week": 5,
    "a": 14,
    "ga": null,
    "gb": null,
    "b": 6
  },
  {
    "week": 5,
    "a": 2,
    "ga": null,
    "gb": null,
    "b": 5
  },
  {
    "week": 5,
    "a": 3,
    "ga": null,
    "gb": null,
    "b": 4
  },
  {
    "week": 6,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 9
  },
  {
    "week": 6,
    "a": 10,
    "ga": null,
    "gb": null,
    "b": 8
  },
  {
    "week": 6,
    "a": 11,
    "ga": null,
    "gb": null,
    "b": 7
  },
  {
    "week": 6,
    "a": 12,
    "ga": null,
    "gb": null,
    "b": 6
  },
  {
    "week": 6,
    "a": 13,
    "ga": null,
    "gb": null,
    "b": 5
  },
  {
    "week": 6,
    "a": 14,
    "ga": null,
    "gb": null,
    "b": 4
  },
  {
    "week": 6,
    "a": 2,
    "ga": null,
    "gb": null,
    "b": 3
  },
  {
    "week": 7,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 8
  },
  {
    "week": 7,
    "a": 9,
    "ga": null,
    "gb": null,
    "b": 7
  },
  {
    "week": 7,
    "a": 10,
    "ga": null,
    "gb": null,
    "b": 6
  },
  {
    "week": 7,
    "a": 11,
    "ga": null,
    "gb": null,
    "b": 5
  },
  {
    "week": 7,
    "a": 12,
    "ga": null,
    "gb": null,
    "b": 4
  },
  {
    "week": 7,
    "a": 13,
    "ga": null,
    "gb": null,
    "b": 3
  },
  {
    "week": 7,
    "a": 14,
    "ga": null,
    "gb": null,
    "b": 2
  },
  {
    "week": 8,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 7
  },
  {
    "week": 8,
    "a": 8,
    "ga": null,
    "gb": null,
    "b": 6
  },
  {
    "week": 8,
    "a": 9,
    "ga": null,
    "gb": null,
    "b": 5
  },
  {
    "week": 8,
    "a": 10,
    "ga": null,
    "gb": null,
    "b": 4
  },
  {
    "week": 8,
    "a": 11,
    "ga": null,
    "gb": null,
    "b": 3
  },
  {
    "week": 8,
    "a": 12,
    "ga": null,
    "gb": null,
    "b": 2
  },
  {
    "week": 8,
    "a": 13,
    "ga": null,
    "gb": null,
    "b": 14
  },
  {
    "week": 9,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 6
  },
  {
    "week": 9,
    "a": 7,
    "ga": null,
    "gb": null,
    "b": 5
  },
  {
    "week": 9,
    "a": 8,
    "ga": null,
    "gb": null,
    "b": 4
  },
  {
    "week": 9,
    "a": 9,
    "ga": null,
    "gb": null,
    "b": 3
  },
  {
    "week": 9,
    "a": 10,
    "ga": null,
    "gb": null,
    "b": 2
  },
  {
    "week": 9,
    "a": 11,
    "ga": null,
    "gb": null,
    "b": 14
  },
  {
    "week": 9,
    "a": 12,
    "ga": null,
    "gb": null,
    "b": 13
  },
  {
    "week": 10,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 5
  },
  {
    "week": 10,
    "a": 6,
    "ga": null,
    "gb": null,
    "b": 4
  },
  {
    "week": 10,
    "a": 7,
    "ga": null,
    "gb": null,
    "b": 3
  },
  {
    "week": 10,
    "a": 8,
    "ga": null,
    "gb": null,
    "b": 2
  },
  {
    "week": 10,
    "a": 9,
    "ga": null,
    "gb": null,
    "b": 14
  },
  {
    "week": 10,
    "a": 10,
    "ga": null,
    "gb": null,
    "b": 13
  },
  {
    "week": 10,
    "a": 11,
    "ga": null,
    "gb": null,
    "b": 12
  },
  {
    "week": 11,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 4
  },
  {
    "week": 11,
    "a": 5,
    "ga": null,
    "gb": null,
    "b": 3
  },
  {
    "week": 11,
    "a": 6,
    "ga": null,
    "gb": null,
    "b": 2
  },
  {
    "week": 11,
    "a": 7,
    "ga": null,
    "gb": null,
    "b": 14
  },
  {
    "week": 11,
    "a": 8,
    "ga": null,
    "gb": null,
    "b": 13
  },
  {
    "week": 11,
    "a": 9,
    "ga": null,
    "gb": null,
    "b": 12
  },
  {
    "week": 11,
    "a": 10,
    "ga": null,
    "gb": null,
    "b": 11
  },
  {
    "week": 12,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 3
  },
  {
    "week": 12,
    "a": 4,
    "ga": null,
    "gb": null,
    "b": 2
  },
  {
    "week": 12,
    "a": 5,
    "ga": null,
    "gb": null,
    "b": 14
  },
  {
    "week": 12,
    "a": 6,
    "ga": null,
    "gb": null,
    "b": 13
  },
  {
    "week": 12,
    "a": 7,
    "ga": null,
    "gb": null,
    "b": 12
  },
  {
    "week": 12,
    "a": 8,
    "ga": null,
    "gb": null,
    "b": 11
  },
  {
    "week": 12,
    "a": 9,
    "ga": null,
    "gb": null,
    "b": 10
  },
  {
    "week": 13,
    "a": 1,
    "ga": null,
    "gb": null,
    "b": 2
  },
  {
    "week": 13,
    "a": 3,
    "ga": null,
    "gb": null,
    "b": 14
  },
  {
    "week": 13,
    "a": 4,
    "ga": null,
    "gb": null,
    "b": 13
  },
  {
    "week": 13,
    "a": 5,
    "ga": null,
    "gb": null,
    "b": 12
  },
  {
    "week": 13,
    "a": 6,
    "ga": null,
    "gb": null,
    "b": 11
  },
  {
    "week": 13,
    "a": 7,
    "ga": null,
    "gb": null,
    "b": 10
  },
  {
    "week": 13,
    "a": 8,
    "ga": null,
    "gb": null,
    "b": 9
  }
];

type Match = {
  week: number;
  a: number;
  ga: number | null;
  gb: number | null;
  b: number;
};

export default function Home() {
  const [week, setWeek] = useState(1);

  // คำนวณตารางคะแนนจากทุกคู่ที่มีการกรอกสกอร์แล้ว
  const standings = useMemo(() => {
    const stats = teams.map((name, index) => ({
      id: index + 1,
      name,
      pl: 0,
      w: 0,
      d: 0,
      l: 0,
      gf: 0,
      ga: 0,
      pts: 0,
    }));

    (allMatches as Match[]).forEach((match) => {
      if (match.ga === null || match.gb === null) return;

      const teamA = stats[match.a - 1];
      const teamB = stats[match.b - 1];

      teamA.pl += 1;
      teamB.pl += 1;
      teamA.gf += match.ga;
      teamA.ga += match.gb;
      teamB.gf += match.gb;
      teamB.ga += match.ga;

      if (match.ga > match.gb) {
        teamA.w += 1;
        teamB.l += 1;
        teamA.pts += 3;
      } else if (match.ga < match.gb) {
        teamB.w += 1;
        teamA.l += 1;
        teamB.pts += 3;
      } else {
        teamA.d += 1;
        teamB.d += 1;
        teamA.pts += 1;
        teamB.pts += 1;
      }
    });

    return stats
      .map((team) => ({ ...team, gd: team.gf - team.ga }))
      .sort((a, b) =>
        b.pts - a.pts ||
        b.gd - a.gd ||
        b.gf - a.gf ||
        a.id - b.id
      );
  }, []);

  const weekMatches = (allMatches as Match[]).filter(
    (match) => match.week === week
  );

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
                        src={`/logos/${team.id}.webp`}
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
                const teamA = teams[match.a - 1];
                const teamB = teams[match.b - 1];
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
                        src={`/logos/${match.a}.webp`}
                        alt={teamA}
                        className="h-9 w-9 shrink-0 object-contain md:h-11 md:w-11"
                      />
                    </div>

                    <div className="whitespace-nowrap rounded-lg bg-black/30 px-3 py-2 text-sm font-black text-lime-400 md:px-5 md:text-lg">
                      {hasScore ? `${match.ga} - ${match.gb}` : "VS"}
                    </div>

                    <div className="flex min-w-0 items-center gap-2">
                      <img
                        src={`/logos/${match.b}.webp`}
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
