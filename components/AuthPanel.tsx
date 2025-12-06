// components/AuthPanel.tsx
import React, { useState } from "react";
import { supabase } from "../supabaseClient";

interface AuthPanelProps {
  onLoggedIn?: () => void; // optional callback if you want to refresh listings, etc.
}

const AuthPanel: React.FC<AuthPanelProps> = ({ onLoggedIn }) => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }

      if (onLoggedIn) onLoggedIn();
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin, // http://localhost:3006
        },
      });
      if (error) throw error;
      // user will be redirected, then come back logged in
    } catch (err: any) {
      setErrorMsg(err.message || "Google login failed");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    if (onLoggedIn) onLoggedIn();
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">
          {mode === "login" ? "Log in" : "Sign up"}
        </h2>
        <button
          type="button"
          className="text-sm text-primary-600 underline"
          onClick={() =>
            setMode((m) => (m === "login" ? "signup" : "login"))
          }
        >
          {mode === "login" ? "Create account" : "Have an account? Log in"}
        </button>
      </div>

      {errorMsg && (
        <p className="text-sm text-red-600">{errorMsg}</p>
      )}

      <form onSubmit={handleEmailSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-semibold mb-1">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 bg-white text-gray-900"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 bg-white text-gray-900"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary-600 text-white font-bold py-2 rounded-lg disabled:opacity-60"
        >
          {loading
            ? "Loading..."
            : mode === "login"
            ? "Log in"
            : "Sign up"}
        </button>
      </form>

      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400">OR</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full border border-gray-300 bg-white text-gray-800 font-semibold py-2 rounded-lg flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <img
          src="https://www.svgrepo.com/show/475656/google-color.svg"
          alt="Google"
          className="w-5 h-5"
        />
        Continue with Google
      </button>

      <button
        type="button"
        onClick={handleLogout}
        className="w-full text-xs text-gray-500 underline mt-2"
      >
        Log out
      </button>
    </div>
  );
};

export default AuthPanel;
