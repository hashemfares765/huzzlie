import React, { useState } from "react";
import { Language } from "../types";
import { TEXTS } from "../constants";
import { supabase } from "../supabaseClient";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (name?: string) => void;
  lang: Language;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLogin,
  lang,
}) => {
  const [mode, setMode] = useState<"login" | "signup">("login");

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setMode("login");
    setErrorMsg(null);
  };

  const handleSubmit = async () => {
    if (!email || !password) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      if (mode === "signup") {
        // EMAIL SIGNUP
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
            },
          },
        });
        if (error) throw error;
      } else {
        // EMAIL LOGIN
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }

      // locally mark user as logged in (your App.tsx uses this)
      onLogin(mode === "signup" ? name : undefined);
      resetForm();
      onClose();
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
          // MUST match one of the Authorized redirect URIs in Google Cloud
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
      // Supabase will redirect away and back; session will be set in App.tsx
      // No need to call onLogin here; the page reload handles it.
    } catch (err: any) {
      setErrorMsg(err.message || "Google login failed");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" onClick={onClose}>
          <div className="absolute inset-0 bg-gray-900 opacity-75"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen">
          &#8203;
        </span>

        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
            {/* Header Toggle */}
            <div className="flex border-b border-gray-200 mb-6">
              <button
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                }}
                className={`flex-1 py-3 text-center font-bold text-sm border-b-2 transition-colors ${
                  mode === "login"
                    ? "border-primary-600 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {TEXTS.login[lang]}
              </button>
              <button
                onClick={() => {
                  setMode("signup");
                  setErrorMsg(null);
                }}
                className={`flex-1 py-3 text-center font-bold text-sm border-b-2 transition-colors ${
                  mode === "signup"
                    ? "border-primary-600 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {TEXTS.signup[lang]}
              </button>
            </div>

            {/* Content */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-800 text-center mb-2">
                {mode === "login"
                  ? TEXTS.welcomeBack[lang]
                  : TEXTS.createAccount[lang]}
              </h3>

              {errorMsg && (
                <p className="text-sm text-red-600 text-center">{errorMsg}</p>
              )}

              {mode === "signup" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {TEXTS.fullName[lang]}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-3 border bg-white text-gray-900"
                  />
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {TEXTS.email[lang]}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-3 border bg-white text-gray-900"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {TEXTS.password[lang]}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-3 border bg-white text-gray-900"
                  required
                />
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-primary-600 text-white font-bold py-3 rounded-xl hover:bg-primary-700 transition-colors shadow-lg disabled:opacity-60"
              >
                {loading
                  ? lang === "en"
                    ? "Loading..."
                    : "جارٍ التحميل..."
                  : mode === "login"
                  ? TEXTS.login[lang]
                  : TEXTS.signup[lang]}
              </button>

              {/* Divider */}
              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">
                    {TEXTS.or[lang]}
                  </span>
                </div>
              </div>

              {/* Google Button */}
              <button
                className="w-full bg-white border border-gray-300 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center disabled:opacity-60"
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
              >
                <img
                  src="https://www.svgrepo.com/show/475656/google-color.svg"
                  className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0"
                  alt="Google"
                />
                Google
              </button>
            </div>
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:text-gray-500 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm"
            >
              {TEXTS.cancel[lang]}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
