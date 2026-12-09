
"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { createClient } from "../lib/supabase";

type Team = {
  id: number;
  name: string;
  logo_url: string | null;
};

type Match = {
  id: number;
  matchday: number;
  home_team_id: number;
  away_team_id: number;
  home_score: number | null;
  away_score: number | null;
  status: "scheduled" | "live" | "finished" | null;
};

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("sharp08292539@gmail.com");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [week, setWeek] = useState(1);

  // ตรวจสอบ Session ของ Supabase
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) {
        setMessage("ตรวจสอบการเข้าสู่ระบบไม่สำเร็จ: " + error.message);
      }

      setLoggedIn(!!data.session);
      setAuthChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // โหลดข้อมูลลีก
  const loadData = useCallback(async () => {
    setLoading(true);
    setMessage("");

    const [teamResult, matchResult] = await Promise.all([
      supabase.from("teams").select("*").order("id"),
      supabase.from("matches").select("*").order("matchday").order("id"),
    ]);

    if (teamResult.error || matchResult.error) {
      setMessage(
        "โหลดข้อมูลไม่สำเร็จ: " +
          (teamResult.error?.message || matchResult.error?.message)
      );
      setLoading(false);
      return;
    }

    setTeams(teamResult.data || []);
    setMatches(matchResult.data || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (loggedIn) {
      loadData();
    }
  }, [loggedIn, loadData]);

  // เข้าสู่ระบบจริง
  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    setLoading(false);

    if (error) {
      setMessage("เข้าสู่ระบบไม่สำเร็จ: " + error.message);
      return;
    }

    setPassword("");
    setMessage("เข้าสู่ระบบสำเร็จ");
  }

  // ส่งอีเมลรีเซ็ตรหัสผ่าน
  async function handleForgotPassword() {
    const adminEmail = email.trim().toLowerCase();

    if (adminEmail !== "sharp08292539@gmail.com") {
      setMessage("กรุณาใช้อีเมลผู้ดูแลระบบที่กำหนด");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(
      adminEmail,
      {
        redirectTo: `${window.location.origin}/auth/confirm`,
      }
    );

    setLoading(false);

    if (error) {
      setMessage("ส่งอีเมลไม่สำเร็จ: " + error.message);
      return;
    }

    setMessage("ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว กรุณาตรวจสอบอีเมล");
  }

  // ออกจากระบบจริง
  async function handleLogout() {
    setLoading(true);

    const { error } = await supabase.auth.signOut();

    setLoading(false);

    if (error) {
      setMessage("ออกจากระบบไม่สำเร็จ: " + error.message);
      return;
    }

    setPassword("");
    setMessage("ออกจากระบบแล้ว");
  }

  // แก้ไขคะแนนในหน้าจอ
  function updateMatch(
    id: number,
    field: "home_score" | "away_score" | "status",
    value: number | string | null
  ) {
    setMatches((current) =>
      current.map((match) =>
        match.id === id ? { ...match, [field]: value } : match
      )
    );
  }

  // ล้างคะแนนกลับเป็นค่าว่าง เพื่อแยกจากผลเสมอ 0-0
  function clearMatchScores(id: number) {
    setMatches((current) =>
      current.map((match) =>
        match.id === id
          ? { ...match, home_score: null, away_score: null, status: "scheduled" }
          : match
      )
    );
  }

  // บันทึกคะแนนลง Supabase และตรวจสอบว่ามีแถวถูกแก้จริง
  async function saveMatch(match: Match) {
    setSavingId(match.id);
    setMessage("");

    if (
      (match.home_score !== null && (!Number.isInteger(match.home_score) || match.home_score < 0)) ||
      (match.away_score !== null && (!Number.isInteger(match.away_score) || match.away_score < 0))
    ) {
      setSavingId(null);
      setMessage("คะแนนต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป");
      return;
    }

    const { data, error } = await supabase
      .from("matches")
      .update({
        home_score: match.home_score,
        away_score: match.away_score,
        status: match.status ?? "scheduled",
      })
      .eq("id", match.id)
      .select("id")
      .maybeSingle();

    setSavingId(null);

    if (error) {
      setMessage("บันทึกไม่สำเร็จ: " + error.message);
      return;
    }

    if (!data) {
      setMessage(
        "ไม่มีข้อมูลถูกแก้ไข กรุณาตรวจสอบสิทธิ์ UPDATE ของ Supabase RLS"
      );
      return;
    }

    setMessage("บันทึกผลการแข่งขันเรียบร้อยแล้ว");
  }

  function getTeamName(id: number) {
    return teams.find((team) => team.id === id)?.name || "ไม่พบทีม";
  }

  if (!authChecked) {
    return (
      <main className="min-h-screen bg-[#061b12] flex items-center justify-center p-6 text-white">
        กำลังตรวจสอบการเข้าสู่ระบบ...
      </main>
    );
  }

  // หน้าเข้าสู่ระบบ
  if (!loggedIn) {
    return (
      <main className="min-h-screen bg-[#061b12] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#102d20] p-8 shadow-xl">
          <h1 className="text-3xl font-bold text-lime-400 text-center">
            TOP SOCCER
          </h1>

          <p className="text-center text-gray-300 mt-2 mb-8">
            ADMIN LOGIN
          </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-white mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg bg-white p-3 text-black"
                placeholder="Admin email"
              />
            </div>

            <div>
              <label className="block text-white mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg bg-white p-3 text-black"
                placeholder="Password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-lime-400 p-3 font-bold text-black hover:bg-lime-300 disabled:opacity-50"
            >
              {loading ? "กำลังเข้าสู่ระบบ..." : "LOGIN"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={loading}
            className="w-full mt-4 text-sm text-lime-300 hover:text-lime-200 disabled:opacity-50"
          >
            ลืมรหัสผ่าน? ส่งอีเมลตั้งรหัสผ่านใหม่
          </button>

          {message && (
            <p className="mt-5 text-center text-white break-words">
              {message}
            </p>
          )}
        </div>
      </main>
    );
  }

  const weekMatches = matches.filter((match) => match.matchday === week);

  return (
    <main className="min-h-screen bg-[#061b12] text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-lime-400">
              TOP SOCCER
            </h1>
            <p className="text-gray-400">ADMIN DASHBOARD</p>
          </div>

          <button
            onClick={handleLogout}
            disabled={loading}
            className="rounded-lg border border-gray-500 px-4 py-2 disabled:opacity-50"
          >
            LOGOUT
          </button>
        </header>

        <section className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#102d20] rounded-xl p-5">
            <p className="text-gray-400">จำนวนทีม</p>
            <p className="text-3xl font-bold text-lime-400">
              {teams.length}
            </p>
          </div>

          <div className="bg-[#102d20] rounded-xl p-5">
            <p className="text-gray-400">จำนวนการแข่งขัน</p>
            <p className="text-3xl font-bold text-lime-400">
              {matches.length}
            </p>
          </div>

          <div className="bg-[#102d20] rounded-xl p-5 col-span-2 md:col-span-1">
            <p className="text-gray-400">สัปดาห์ที่กำลังจัดการ</p>
            <p className="text-3xl font-bold text-lime-400">
              {week} / 13
            </p>
          </div>
        </section>

        <section className="bg-[#102d20] rounded-xl p-5 mb-6">
          <div className="flex justify-between items-center flex-wrap gap-3 mb-4">
            <h2 className="text-xl font-bold">โปรแกรมการแข่งขัน</h2>

            <button
              onClick={loadData}
              disabled={loading}
              className="bg-lime-400 text-black rounded-lg px-4 py-2 font-bold disabled:opacity-50"
            >
              {loading ? "กำลังโหลด..." : "รีเฟรชข้อมูล"}
            </button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-13 gap-2">
            {Array.from({ length: 13 }, (_, i) => i + 1).map((w) => (
              <button
                key={w}
                onClick={() => setWeek(w)}
                className={`rounded-lg py-3 font-bold ${
                  week === w
                    ? "bg-lime-400 text-black"
                    : "bg-[#061b12] text-white hover:bg-[#244b35]"
                }`}
              >
                W{w}
              </button>
            ))}
          </div>
        </section>

        {message && (
          <div className="bg-[#244b35] rounded-lg p-4 mb-5 break-words">
            {message}
          </div>
        )}

        <section className="space-y-4">
          {loading ? (
            <p className="text-center py-10">กำลังโหลดข้อมูล...</p>
          ) : weekMatches.length === 0 ? (
            <p className="text-center py-10 text-gray-400">
              ไม่พบการแข่งขันในสัปดาห์นี้
            </p>
          ) : (
            weekMatches.map((match) => (
              <div
                key={match.id}
                className="bg-[#102d20] rounded-xl p-4 md:p-5"
              >
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-lime-400 font-bold">
                    WEEK {match.matchday}
                  </span>

                  <div className="flex items-center gap-2">
                    <select
                      value={match.status || "scheduled"}
                      onChange={(e) =>
                        updateMatch(match.id, "status", e.target.value)
                      }
                      className="bg-[#061b12] border border-gray-600 rounded-lg p-2 text-sm"
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="live">Live</option>
                      <option value="finished">Finished</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => clearMatchScores(match.id)}
                      className="rounded-lg border border-red-500/60 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10"
                    >
                      ล้างสกอร์
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
                  <div className="text-center">
                    <p className="font-bold text-sm md:text-base">
                      {getTeamName(match.home_team_id)}
                    </p>

                    <div className="flex justify-center items-center gap-2 mt-3">
                      <button
                        onClick={() =>
                          updateMatch(
                            match.id,
                            "home_score",
                            Math.max(0, (match.home_score ?? 0) - 1)
                          )
                        }
                        className="bg-red-700 rounded-lg w-9 h-9 font-bold"
                      >
                        −
                      </button>

                      <span className="text-3xl font-bold w-8 text-center">
                        {match.home_score ?? "—"}
                      </span>

                      <button
                        onClick={() =>
                          updateMatch(
                            match.id,
                            "home_score",
                            (match.home_score ?? 0) + 1
                          )
                        }
                        className="bg-green-700 rounded-lg w-9 h-9 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <span className="text-gray-400 font-bold">VS</span>

                  <div className="text-center">
                    <p className="font-bold text-sm md:text-base">
                      {getTeamName(match.away_team_id)}
                    </p>

                    <div className="flex justify-center items-center gap-2 mt-3">
                      <button
                        onClick={() =>
                          updateMatch(
                            match.id,
                            "away_score",
                            Math.max(0, (match.away_score ?? 0) - 1)
                          )
                        }
                        className="bg-red-700 rounded-lg w-9 h-9 font-bold"
                      >
                        −
                      </button>

                      <span className="text-3xl font-bold w-8 text-center">
                        {match.away_score ?? "—"}
                      </span>

                      <button
                        onClick={() =>
                          updateMatch(
                            match.id,
                            "away_score",
                            (match.away_score ?? 0) + 1
                          )
                        }
                        className="bg-green-700 rounded-lg w-9 h-9 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => saveMatch(match)}
                  disabled={savingId === match.id}
                  className="w-full mt-5 rounded-lg bg-lime-400 text-black font-bold py-3 hover:bg-lime-300 disabled:opacity-50"
                >
                  {savingId === match.id
                    ? "กำลังบันทึก..."
                    : "บันทึกผลการแข่งขัน"}
                </button>
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
