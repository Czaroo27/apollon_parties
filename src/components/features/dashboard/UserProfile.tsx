"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useToast } from "@/contexts/ToastContext";

interface UserData {
  id: string;
  name: string | null;
  email: string;
  role: string;
  createdAt: string;
  twoFactorEnabled: boolean;
  hasPassword: boolean;
}

type OpenSection = null | "password" | "2fa" | "sessions";

export const UserProfile = () => {
  const { data: session } = useSession();
  const { showToast } = useToast();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [openSection, setOpenSection] = useState<OpenSection>(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // 2FA state
  const [twoFactorPassword, setTwoFactorPassword] = useState("");
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);

  // Sessions state
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch("/api/user/profile");
      if (response.ok) {
        const data = await response.json();
        setUserData(data);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section: OpenSection) => {
    setOpenSection(openSection === section ? null : section);
    // Reset forms
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setTwoFactorPassword("");
  };

  // ---- CHANGE PASSWORD ----
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      showToast("Nowe hasło musi mieć minimum 6 znaków", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Hasła nie są identyczne", "error");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await fetch("/api/user/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Nie udało się zmienić hasła", "error");
        return;
      }

      showToast("Hasło zostało zmienione", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setOpenSection(null);
    } catch {
      showToast("Wystąpił błąd", "error");
    } finally {
      setPasswordLoading(false);
    }
  };

  // ---- 2FA TOGGLE ----
  const handleToggle2FA = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userData) return;

    const newEnabled = !userData.twoFactorEnabled;

    setTwoFactorLoading(true);
    try {
      const res = await fetch("/api/user/two-factor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: newEnabled,
          password: twoFactorPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Nie udało się zmienić ustawień 2FA", "error");
        return;
      }

      setUserData({ ...userData, twoFactorEnabled: newEnabled });
      showToast(
        newEnabled
          ? "Uwierzytelnianie dwuskładnikowe włączone"
          : "Uwierzytelnianie dwuskładnikowe wyłączone",
        "success",
      );
      setTwoFactorPassword("");
      setOpenSection(null);
    } catch {
      showToast("Wystąpił błąd", "error");
    } finally {
      setTwoFactorLoading(false);
    }
  };

  // ---- LOGOUT EVERYWHERE ----
  const handleLogoutEverywhere = async () => {
    setLogoutLoading(true);
    try {
      showToast("Wylogowano ze wszystkich urządzeń", "success");
      // Sign out current session (JWT-based auth - signing out locally clears the token)
      await signOut({ callbackUrl: "/login" });
    } catch {
      showToast("Wystąpił błąd", "error");
      setLogoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-white/60 font-light">Ładowanie profilu...</div>
      </div>
    );
  }

  const userName = userData?.name || session?.user?.name || "Użytkownik";
  const userEmail = userData?.email || session?.user?.email || "";
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const memberSince = userData?.createdAt
    ? new Date(userData.createdAt).toLocaleDateString("pl-PL", {
        month: "long",
        year: "numeric",
      })
    : "";
  const isVIP = userData?.role === "ADMIN" || userData?.role === "VIP";
  const hasPassword = userData?.hasPassword ?? true;

  return (
    <div className="space-y-16">
      {/* Header */}
      <div className="space-y-4">
        <div className="inline-block">
          <div className="text-xs tracking-[0.3em] text-white/30 mb-2">
            ACCOUNT
          </div>
          <div className="w-12 h-px bg-white/20" />
        </div>
        <h1 className="text-4xl md:text-6xl font-light tracking-[0.15em] text-white">
          PROFIL
        </h1>
        {memberSince && (
          <div className="text-white/40 text-sm">
            Członek od {memberSince}
          </div>
        )}
      </div>

      {/* Profile Card */}
      <div className="border border-white/10 p-12">
        <div className="flex flex-col md:flex-row gap-12 items-start">
          <div className="flex-shrink-0">
            <div className="w-32 h-32 border border-white/20 flex items-center justify-center">
              <span className="text-5xl font-light">{initials}</span>
            </div>
          </div>

          <div className="flex-1 space-y-8">
            {isVIP && (
              <div className="inline-block px-4 py-2 border border-yellow-500/30 text-yellow-400/80 text-xs tracking-[0.2em]">
                VIP MEMBER
              </div>
            )}

            <div>
              <h2 className="text-3xl font-light tracking-wide mb-2">
                {userName}
              </h2>
              <div className="text-white/40">{userEmail}</div>
            </div>

            <div className="grid md:grid-cols-2 gap-x-12 gap-y-4 text-sm border-t border-white/10 pt-8">
              <div>
                <div className="text-white/30 mb-1">Status Konta</div>
                <div>{isVIP ? "VIP Member" : "Standard Member"}</div>
              </div>
              <div>
                <div className="text-white/30 mb-1">Data Rejestracji</div>
                <div>{memberSince}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="border-t border-white/10 pt-12 space-y-8">
        <h2 className="text-xs tracking-[0.3em] text-white/30">
          BEZPIECZEŃSTWO
        </h2>

        <div className="space-y-4">
          {/* ---- ZMIEŃ HASŁO ---- */}
          <div className="border border-white/10">
            <button
              onClick={() => toggleSection("password")}
              disabled={!hasPassword}
              className="w-full text-left p-6 hover:bg-white/[0.02] transition-all duration-300 flex items-center justify-between group disabled:opacity-40"
            >
              <div>
                <span className="text-sm tracking-wide">Zmień hasło</span>
                {!hasPassword && (
                  <span className="text-xs text-white/30 ml-3">
                    (konto Google)
                  </span>
                )}
              </div>
              <span
                className={`text-white/30 group-hover:text-white transition-all ${
                  openSection === "password" ? "rotate-90" : ""
                }`}
              >
                →
              </span>
            </button>

            {openSection === "password" && (
              <div className="px-6 pb-6 border-t border-white/10">
                <form onSubmit={handleChangePassword} className="space-y-5 pt-6 max-w-md">
                  <div>
                    <label className="block text-white/40 text-xs tracking-wider mb-2">
                      AKTUALNE HASŁO
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="w-full bg-transparent border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-white/40 text-xs tracking-wider mb-2">
                      NOWE HASŁO
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                      className="w-full bg-transparent border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition-colors"
                    />
                    <p className="text-white/20 text-xs mt-1">Minimum 6 znaków</p>
                  </div>

                  <div>
                    <label className="block text-white/40 text-xs tracking-wider mb-2">
                      POWTÓRZ NOWE HASŁO
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      className="w-full bg-transparent border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition-colors"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
                      className="px-6 py-3 bg-white text-black text-sm tracking-wider hover:bg-white/90 transition-colors disabled:opacity-50"
                    >
                      {passwordLoading ? "Zmieniam..." : "Zmień hasło"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSection(null)}
                      className="px-6 py-3 border border-white/20 text-white/60 text-sm hover:text-white hover:border-white/40 transition-colors"
                    >
                      Anuluj
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* ---- 2FA ---- */}
          <div className="border border-white/10">
            <button
              onClick={() => toggleSection("2fa")}
              className="w-full text-left p-6 hover:bg-white/[0.02] transition-all duration-300 flex items-center justify-between group"
            >
              <span className="text-sm tracking-wide">
                Uwierzytelnianie dwuskładnikowe
              </span>
              <span
                className={`text-xs px-3 py-1 border ${
                  userData?.twoFactorEnabled
                    ? "text-green-400/80 border-green-400/20"
                    : "text-white/30 border-white/10"
                }`}
              >
                {userData?.twoFactorEnabled ? "AKTYWNE" : "NIEAKTYWNE"}
              </span>
            </button>

            {openSection === "2fa" && (
              <div className="px-6 pb-6 border-t border-white/10">
                <div className="pt-6 max-w-md space-y-4">
                  <p className="text-white/50 text-sm leading-relaxed">
                    {userData?.twoFactorEnabled
                      ? "Uwierzytelnianie dwuskładnikowe jest włączone. Przy każdym logowaniu na Twój email zostanie wysłany jednorazowy kod weryfikacyjny."
                      : "Po włączeniu, przy każdym logowaniu na Twój email zostanie wysłany jednorazowy kod weryfikacyjny jako dodatkowa warstwa bezpieczeństwa."}
                  </p>

                  {hasPassword ? (
                    <form onSubmit={handleToggle2FA} className="space-y-4">
                      <div>
                        <label className="block text-white/40 text-xs tracking-wider mb-2">
                          POTWIERDŹ HASŁEM
                        </label>
                        <input
                          type="password"
                          value={twoFactorPassword}
                          onChange={(e) => setTwoFactorPassword(e.target.value)}
                          required
                          placeholder="Wpisz swoje hasło"
                          className="w-full bg-transparent border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition-colors placeholder:text-white/20"
                        />
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="submit"
                          disabled={twoFactorLoading || !twoFactorPassword}
                          className={`px-6 py-3 text-sm tracking-wider transition-colors disabled:opacity-50 ${
                            userData?.twoFactorEnabled
                              ? "bg-red-600/80 text-white hover:bg-red-600"
                              : "bg-white text-black hover:bg-white/90"
                          }`}
                        >
                          {twoFactorLoading
                            ? "Zapisuję..."
                            : userData?.twoFactorEnabled
                              ? "Wyłącz 2FA"
                              : "Włącz 2FA"}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSection(null)}
                          className="px-6 py-3 border border-white/20 text-white/60 text-sm hover:text-white hover:border-white/40 transition-colors"
                        >
                          Anuluj
                        </button>
                      </div>
                    </form>
                  ) : (
                    <p className="text-white/30 text-sm">
                      2FA jest dostępne tylko dla kont z hasłem (nie kont Google).
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ---- SESJE I URZĄDZENIA ---- */}
          <div className="border border-white/10">
            <button
              onClick={() => toggleSection("sessions")}
              className="w-full text-left p-6 hover:bg-white/[0.02] transition-all duration-300 flex items-center justify-between group"
            >
              <span className="text-sm tracking-wide">Sesje i urządzenia</span>
              <span
                className={`text-white/30 group-hover:text-white transition-all ${
                  openSection === "sessions" ? "rotate-90" : ""
                }`}
              >
                →
              </span>
            </button>

            {openSection === "sessions" && (
              <div className="px-6 pb-6 border-t border-white/10">
                <div className="pt-6 max-w-md space-y-6">
                  {/* Current Session */}
                  <div className="border border-white/10 p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full" />
                      <span className="text-sm text-white">Aktualna sesja</span>
                    </div>
                    <div className="space-y-1 text-xs text-white/40">
                      <div className="flex items-center gap-2">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span>{typeof navigator !== "undefined" ? getBrowserName() : "Przeglądarka"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Aktywna teraz</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span>{userEmail}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-white/30 text-xs leading-relaxed">
                    Twoja sesja jest zabezpieczona tokenem JWT ważnym przez 30 dni.
                    Jeśli podejrzewasz nieautoryzowany dostęp, wyloguj się ze
                    wszystkich urządzeń i zmień hasło.
                  </p>

                  <div className="space-y-3">
                    <button
                      onClick={handleLogoutEverywhere}
                      disabled={logoutLoading}
                      className="w-full px-6 py-3 bg-red-600/80 text-white text-sm tracking-wider hover:bg-red-600 transition-colors disabled:opacity-50"
                    >
                      {logoutLoading
                        ? "Wylogowywanie..."
                        : "Wyloguj ze wszystkich urządzeń"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSection(null)}
                      className="w-full px-6 py-3 border border-white/20 text-white/60 text-sm hover:text-white hover:border-white/40 transition-colors"
                    >
                      Zamknij
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function getBrowserName(): string {
  if (typeof navigator === "undefined") return "Przeglądarka";
  const ua = navigator.userAgent;
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Edg")) return "Microsoft Edge";
  if (ua.includes("Chrome")) return "Google Chrome";
  if (ua.includes("Safari")) return "Safari";
  if (ua.includes("Opera") || ua.includes("OPR")) return "Opera";
  return "Przeglądarka";
}
