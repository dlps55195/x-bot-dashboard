"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const [cookies, setCookies] = useState("");
  const [targetList, setTargetList] = useState("");
  const [status, setStatus] = useState("idle");
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push("/login");
      setUser(user);
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (data) {
        setCookies(data.x_cookies || "");
        setTargetList(data.target_lists?.[0] || "");
      }
    };
    checkUser();
  }, [router]);

  const handleLaunch = async () => {
    setStatus("saving");
    await supabase.from("profiles").update({
      x_cookies: cookies,
      target_lists: [targetList],
      is_active: true,
    }).eq("id", user.id);

    setStatus("triggering");
    const res = await fetch("/api/trigger-bot", { method: "POST" });
    if (res.ok) {
      setStatus("success");
      setTimeout(() => setStatus("idle"), 3000);
    } else {
      alert("Trigger failed.");
      setStatus("idle");
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">X-Bot SaaS Dashboard</h1>
        <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
          <label className="block text-sm mb-2 text-zinc-400">X Cookies (JSON)</label>
          <textarea 
            className="w-full h-32 bg-black border border-zinc-700 p-3 rounded-lg text-xs font-mono text-blue-400"
            value={cookies}
            onChange={(e) => setCookies(e.target.value)}
          />
        </div>
        <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
          <label className="block text-sm mb-2 text-zinc-400">Target List URL</label>
          <input 
            className="w-full bg-black border border-zinc-700 p-3 rounded-lg"
            value={targetList}
            onChange={(e) => setTargetList(e.target.value)}
          />
        </div>
        <button 
          onClick={handleLaunch}
          disabled={status !== "idle"}
          className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all"
        >
          {status === "idle" ? "Save & Launch Bot 🚀" : "Processing..."}
        </button>
      </div>
    </div>
  );
}
