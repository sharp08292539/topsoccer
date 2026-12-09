
"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/app/lib/supabase";

export default function ResetPasswordPage() {
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (error) {
      setMessage("ตั้งรหัสผ่านไม่สำเร็จ: " + error.message);
      return;
    }

    setMessage("ตั้งรหัสผ่านสำเร็จแล้ว กำลังไปหน้า Admin...");

    setTimeout(() => {
      window.location.href = "/admin";
    }, 1500);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl"
      >
        <h1 className="mb-2 text-2xl font-bold text-slate-900">
          ตั้งรหัสผ่านใหม่
        </h1>

        <p className="mb-6 text-sm text-slate-500">
          กรุณาตั้งรหัสผ่านใหม่สำหรับผู้ดูแลระบบ TOP SOCCER
        </p>

        <label className="mb-2 block text-sm font-medium text-slate-700">
          รหัสผ่านใหม่
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-4 w-full rounded-lg border border-slate-300 p-3 text-slate-900"
          placeholder="อย่างน้อย 8 ตัวอักษร"
          required
          minLength={8}
        />

        <label className="mb-2 block text-sm font-medium text-slate-700">
          ยืนยันรหัสผ่านใหม่
        </label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="mb-5 w-full rounded-lg border border-slate-300 p-3 text-slate-900"
          placeholder="กรอกรหัสผ่านอีกครั้ง"
          required
        />

        {message && (
          <p className="mb-4 text-sm text-blue-700">{message}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "กำลังบันทึก..." : "บันทึกรหัสผ่านใหม่"}
        </button>
      </form>
    </main>
  );
}
