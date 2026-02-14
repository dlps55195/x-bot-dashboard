"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleAuth = async (type: "LOGIN" | "SIGNUP") => {
    setLoading(true);
    setMessage("");

    const { error } = type === "LOGIN" 
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(type === "SIGNUP" ? "Check your email for the link!" : "Logged in!");
      if (type === "LOGIN") router.push("/");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-xl">
        <h1 className="text-2xl font-bold mb-2 text-center">Welcome to X-Bot</h1>
        <p className="text-zinc-500 text-sm text-center mb-8">Sign in or create an account to continue</p>

        <div className="space-y-4">
          <input
            type="email"
            placeholder="Email Address"
            className="w-full bg-black border border-zinc-700 p-3 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full bg-black border border-zinc-700 p-3 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          
          <button
            onClick={() => handleAuth("LOGIN")}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-lg font-semibold transition-all"
          >
            {loading ? "Processing..." : "Log In"}
          </button>

          <button
            onClick={() => handleAuth("SIGNUP")}
            disabled={loading}
            className="w-full bg-transparent border border-zinc-700 hover:bg-zinc-800 py-3 rounded-lg font-semibold transition-all"
          >
            Create Account
          </button>
        </div>

        {message && (
          <p className="mt-4 text-center text-sm text-blue-400 font-medium">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}