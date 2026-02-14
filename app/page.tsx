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

  // 1. Load User Data on Mount
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push("/login");
      setUser(user);

      const { data } = await supabase
        .from("profiles")
        .select("x_cookies, target_lists")
        .eq("id", user.id)
        .single();

      if (data) {
        setCookies(data.x_cookies || "");
        setTargetList(data.target_lists?.[0] || "");
      }
    };
    checkUser();
  }, [router]);

  // 2. Save Data & Trigger Bot
  const handleLaunch = async () => {
    setStatus("saving");

    // Update Supabase
    const { error } = await supabase
      .from("profiles")
      .update({
        x_cookies: cookies,
        target_lists: [targetList],
        is_active: true,
      })
      .eq("id", user.id);

    if (error) {
      alert("DB Error: " + error.message);
      return setStatus("idle");
    }

    // Trigger GitHub Action
    setStatus("triggering");
    const res = await fetch("/api/trigger-bot", { method: "POST" });
    
    if (res.ok) {
      setStatus("success");
      setTimeout(() => setStatus("idle"), 3000);
    } else {
      alert("Trigger failed. Check your GitHub Token.");
      setStatus("idle");
    }
  };

  if (!user) return <div className="bg-black min-h-screen" />;

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-bold">Bot Command Center</h1>
            <p className="text-zinc-500">Manage your X automation settings</p>
          </div>
          <button 
            onClick={() => supabase.auth.signOut().then(() => router.push("/login"))}
            className="text-sm text-zinc-400 hover:text-white"
          >
            Sign Out
          </button>
        </header>

        <div className="grid gap-8">
          {/* Section: Cookies */}
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
            <label className="block text-sm font-medium mb-2 text-zinc-300">
              X Cookies (JSON Format)
            </label>
            <textarea
              className="w-full h-48 bg-black border border-zinc-700 rounded-lg p-4 font-mono text-xs text-blue-400 focus:outline-none focus:border-blue-500"
              placeholder='[{"name": "auth_token", "value": "..."}]'
              value={cookies}
              onChange={(e) => setCookies(e.target.value)}
            />
          </div>

          {/* Section: Targeting */}
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
            <label className="block text-sm font-medium mb-2 text-zinc-300">
              Target X List URL
            </label>
            <input
              type="text"
              className="w-full bg-black border border-zinc-700 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-500"
              placeholder="https://x.com/i/lists/..."
              value={targetList}
              onChange={(e) => setTargetList(e.target.value)}
            />
          </div>

          {/* Action Button */}
          <button
            onClick={handleLaunch}
            disabled={status !== "idle"}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
              status === "success" ? "bg-green-600" : "bg-blue-600 hover:bg-blue-500"
            } disabled:opacity-50`}
          >
            {status === "idle" && "Save & Launch Worker 🚀"}
            {status === "saving" && "Updating Database..."}
            {status === "triggering" && "Waking up GitHub Actions..."}
            {status === "success" && "Worker Started Successfully! ✅"}
          </button>
        </div>
      </div>
    </div>
  );
}
