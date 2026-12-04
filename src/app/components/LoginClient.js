"use client";

import React, { useState } from "react";
import { useAuth } from "@/app/context/AuthContext";

export default function LoginClient({
  apiEndpoint = "/api/logine",
  registerEndpoint = "/api/usersRegister",
  redirectTo = "/products",
  backgroundUrl = "/image/p1.jpg",
}) {
  const { setUser, refreshUser } = useAuth();

  const [isRegisterFlipped, setIsRegisterFlipped] = useState(false);

  // Login states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Register states
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");

  const completeAuthAndRedirect = async (data) => {
    if (typeof refreshUser === "function") {
      await refreshUser();
    } else {
      const loggedInAccount = data.employee
        ? {
            ...data.employee,
            type: "employee",
            roleName: data.employee.role?.name || data.employee.role || "",
            branchName:
              data.employee.branch?.name || data.employee.branch || "",
          }
        : data.user
        ? { ...data.user, type: "user" }
        : null;

      if (loggedInAccount && typeof setUser === "function") {
        setUser(loggedInAccount);
      }
    }

    window.location.assign(redirectTo);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        setLoading(false);
        return;
      }

      await completeAuthAndRedirect(data);
    } catch {
      setError("An error occurred during login. Please try again.");
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");

    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      setRegError("Please fill in name, email, and password.");
      return;
    }

    if (regPassword.length < 6) {
      setRegError("Password must be at least 6 characters long.");
      return;
    }

    setRegLoading(true);

    try {
      const res = await fetch(registerEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setRegError(data.error || "Failed to create account.");
        setRegLoading(false);
        return;
      }

      await completeAuthAndRedirect(data);
    } catch {
      setRegError("An error occurred during registration. Please try again.");
      setRegLoading(false);
    }
  };

  const flipToRegister = () => {
    setError("");
    setRegError("");
    setIsRegisterFlipped(true);
  };

  const flipToLogin = () => {
    setError("");
    setRegError("");
    setIsRegisterFlipped(false);
  };

  return (
    <div
      dir="ltr"
      className="min-h-screen w-full relative flex items-center justify-center p-6 overflow-hidden bg-[#2C221E] text-left"
    >
      <img
        src={backgroundUrl}
        alt="Store background"
        className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none"
      />

      <div className="absolute inset-0 bg-[#2C221E]/80 backdrop-blur-[2px] pointer-events-none"></div>

      {/* 3D Flip Container */}
      <div
        className="relative z-10 w-full max-w-md"
        style={{ perspective: "1400px" }}
      >
        <div
          className="relative w-full transition-transform duration-700"
          style={{
            transformStyle: "preserve-3d",
            transform: isRegisterFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* Front Face: Login */}
          <div
            className="w-full bg-[#2C221E]/90 border border-[#5c4033]/60 p-8 rounded-3xl shadow-2xl text-[#F5EBE6] backdrop-blur-xl"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            <div className="text-center mb-8">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#F5EBE6]">
                Welcome to our store
              </h1>
              <p className="text-xs text-[#E3D5CA]/70 mt-1">
                Please sign in to your account
              </p>
            </div>

            {error && (
              <div className="relative overflow-hidden flex items-start gap-3.5 p-4 rounded-2xl mb-6 bg-rose-950/70 border border-rose-500/30 text-rose-100 backdrop-blur-md shadow-lg shadow-rose-950/30">
                <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-rose-500 rounded-l-2xl"></div>
                <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    ></path>
                  </svg>
                </div>
                <div className="flex-1 pt-0.5 text-left">
                  <h4 className="font-semibold text-rose-400 text-sm">
                    System Error
                  </h4>
                  <p className="text-xs text-rose-200/80 mt-0.5">{error}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setError("")}
                  className="text-rose-400/60 hover:text-rose-200"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                </button>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#E3D5CA] mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] p-3.5 pl-11 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4A373] transition text-left"
                  />
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8C7A6B]">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                      ></path>
                    </svg>
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#E3D5CA] mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] p-3.5 pl-11 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4A373] transition text-left"
                  />
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8C7A6B]">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      ></path>
                    </svg>
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] text-[#2C221E] font-extrabold py-4 rounded-xl shadow-lg hover:from-[#e0b182] hover:to-[#9c6534] transition duration-300 transform active:scale-95 disabled:opacity-50 mt-2"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {/* Register Link */}
            <div className="mt-6 pt-5 border-t border-[#5c4033]/50 text-center text-xs text-[#E3D5CA]/75">
              <span>Don&apos;t have an account? </span>
              <button
                type="button"
                onClick={flipToRegister}
                className="font-extrabold text-[#D4A373] hover:text-[#e0b182] underline underline-offset-4 transition"
              >
                Register
              </button>
            </div>
          </div>

          {/* Back Face (Flipped 180deg): Register */}
          <div
            className="w-full bg-[#2C221E]/90 border border-[#5c4033]/60 p-8 rounded-3xl shadow-2xl text-[#F5EBE6] backdrop-blur-xl flex flex-col justify-center"
            style={{
              position: "absolute",
              top: "-20px",
              left: 0,
              height: "calc(100% + 40px)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="text-center mb-6">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#F5EBE6]">
                Create Account
              </h2>
              <p className="text-xs text-[#E3D5CA]/70 mt-1">
                Register a new customer account
              </p>
            </div>

            {regError && (
              <div className="relative overflow-hidden flex items-start gap-3 p-3.5 rounded-2xl mb-5 bg-rose-950/70 border border-rose-500/30 text-rose-100 backdrop-blur-md">
                <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-rose-500 rounded-l-2xl"></div>
                <div className="flex-1 text-xs text-rose-200/90 text-left">
                  {regError}
                </div>
                <button
                  type="button"
                  onClick={() => setRegError("")}
                  className="text-rose-400/70 hover:text-rose-200"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                </button>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#E3D5CA] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Your full name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] p-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4A373] transition text-left"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#E3D5CA] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="Your email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] p-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4A373] transition text-left"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#E3D5CA] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="At least 6 characters"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] p-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4A373] transition text-left"
                />
              </div>

              <button
                type="submit"
                disabled={regLoading}
                className="w-full bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] text-[#2C221E] font-extrabold py-4 rounded-xl shadow-lg hover:from-[#e0b182] hover:to-[#9c6534] transition duration-300 transform active:scale-95 disabled:opacity-50 mt-2"
              >
                {regLoading ? "Creating account..." : "Register"}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-[#5c4033]/50 text-center text-xs text-[#E3D5CA]/75">
              <span>Already have an account? </span>
              <button
                type="button"
                onClick={flipToLogin}
                className="font-extrabold text-[#D4A373] hover:text-[#e0b182] underline underline-offset-4 transition"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}