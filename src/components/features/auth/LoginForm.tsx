"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Logo from "@/components/ui/logo/Logo";
import { useToast } from "@/contexts/ToastContext";

export const LoginForm = () => {
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showTwoFactor, setShowTwoFactor] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const router = useRouter();

  // Timer dla ponownego wysłania kodu
  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [resendTimer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const checkResponse = await fetch("/api/auth/check-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (checkResponse.ok) {
        const data = await checkResponse.json();
        if (!data.isVerified && data.exists) {
          await fetch("/api/auth/resend-code", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email }),
          });

          setShowVerification(true);
          setResendTimer(60);
          setError("");
          setLoading(false);
          return;
        }
      }

      // Sprawdź 2FA przed logowaniem
      try {
        const twoFaCheck = await fetch("/api/auth/check-2fa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const twoFaData = await twoFaCheck.json();

        if (twoFaData.twoFactorRequired) {
          setShowTwoFactor(true);
          setResendTimer(60);
          setError("");
          setLoading(false);
          return;
        }
      } catch {
        // Jeśli check-2fa nie działa, kontynuuj normalnie
      }

      // Spróbuj się zalogować
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: "/dashboard",
      });

      if (result?.error) {
        setError("Nieprawidłowy email lub hasło");
      } else {
        if (rememberMe) {
          localStorage.setItem("rememberMe", "true");
        } else {
          localStorage.removeItem("rememberMe");
        }
        router.push("/dashboard");
      }
    } catch (error) {
      setError("Wystąpił błąd. Spróbuj ponownie.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (verificationCode.length !== 6) {
      setError("Kod musi mieć 6 cyfr");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          code: verificationCode,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Nieprawidłowy kod weryfikacyjny");
        setLoading(false);
        return;
      }

      // Automatyczne logowanie po weryfikacji
      const signInResult = await signIn("credentials", {
        email: email,
        password: password,
        redirect: false,
      });

      if (signInResult?.error) {
        setError("Weryfikacja udana. Zaloguj się ponownie.");
        setShowVerification(false);
      } else {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Verification error:", error);
      setError("Wystąpił błąd podczas weryfikacji");
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendTimer > 0) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/resend-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Nie udało się wysłać kodu");
        setLoading(false);
        return;
      }

      setResendTimer(60);
      setError("");
      setLoading(false);
    } catch (error) {
      console.error("Resend error:", error);
      setError("Wystąpił błąd podczas wysyłania kodu");
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Wprowadź adres email");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Nie udało się wysłać kodu");
        setLoading(false);
        return;
      }

      setShowResetPassword(true);
      setResendTimer(60);
      setError("");
      setLoading(false);
    } catch (error) {
      console.error("Forgot password error:", error);
      setError("Wystąpił błąd podczas wysyłania kodu");
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (resetCode.length !== 6) {
      setError("Kod musi mieć 6 cyfr");
      return;
    }

    if (newPassword.length < 6) {
      setError("Hasło musi mieć minimum 6 znaków");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          code: resetCode,
          newPassword,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Nie udało się zresetować hasła");
        setLoading(false);
        return;
      }

      // Hasło zresetowane - wróć do logowania
      showToast(
        "Hasło zostało zmienione. Możesz się teraz zalogować.",
        "success",
      );
      setShowResetPassword(false);
      setResetCode("");
      setNewPassword("");
      setError("");
      setLoading(false);
    } catch (error) {
      console.error("Reset password error:", error);
      setError("Wystąpił błąd podczas resetowania hasła");
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl: "/dashboard" });
  };

  // Jeśli pokazujemy formularz resetowania hasła
  if (showResetPassword) {
    return (
      <div className='w-full max-w-md space-y-6 md:space-y-8'>
        {/* Logo */}
        <Link
          href='/'
          className='inline-block text-2xl md:text-3xl font-bold text-white tracking-[0.3em] font-[family-name:var(--font-heading)]'
        >
          Apollon Parties
        </Link>

        {/* Header */}
        <div className='space-y-2'>
          <h1 className='text-3xl md:text-4xl font-bold text-white'>
            Zresetuj hasło
          </h1>
          <p className='text-white/60'>
            Wysłaliśmy kod weryfikacyjny na adres{" "}
            <span className='text-white font-semibold'>{email}</span>
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className='p-4 bg-red-500/20 border border-red-500/30 rounded text-red-300 text-sm'>
            {error}
          </div>
        )}

        {/* Reset Form */}
        <form className='space-y-6' onSubmit={handleResetPassword}>
          <div className='space-y-2'>
            <label className='text-sm text-white/80 uppercase tracking-wider'>
              Kod weryfikacyjny
            </label>
            <input
              type='text'
              placeholder='000000'
              value={resetCode}
              onChange={(e) =>
                setResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              disabled={loading}
              maxLength={6}
              className='w-full px-0 py-3 bg-transparent border-b border-white/20 text-white text-2xl text-center tracking-[0.5em] placeholder:text-white/30 focus:border-white focus:outline-none transition-colors disabled:opacity-50'
            />
            <p className='text-xs text-white/40 mt-1 text-center'>
              Wprowadź 6-cyfrowy kod z emaila
            </p>
          </div>

          <div className='space-y-2'>
            <label className='text-sm text-white/80 uppercase tracking-wider'>
              Nowe hasło
            </label>
            <input
              type='password'
              placeholder='••••••••'
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={loading}
              minLength={6}
              className='w-full px-0 py-3 bg-transparent border-b border-white/20 text-white placeholder:text-white/30 focus:border-white focus:outline-none transition-colors disabled:opacity-50'
            />
            <p className='text-xs text-white/40 mt-1'>Minimum 6 znaków</p>
          </div>

          <button
            type='submit'
            disabled={
              loading || resetCode.length !== 6 || newPassword.length < 6
            }
            className='w-full py-4 bg-white text-black font-semibold uppercase tracking-wider hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
          >
            {loading ? "Resetowanie..." : "Zresetuj hasło"}
          </button>
        </form>

        {/* Resend Code */}
        <div className='text-center space-y-3'>
          <p className='text-white/60 text-sm'>Nie otrzymałeś kodu?</p>
          {resendTimer > 0 ? (
            <p className='text-white/40 text-sm'>
              Ponownie wyślij za {resendTimer}s
            </p>
          ) : (
            <button
              onClick={(e) => handleForgotPassword(e)}
              disabled={loading}
              className='text-white font-semibold hover:underline disabled:opacity-50'
            >
              Wyślij kod ponownie
            </button>
          )}
        </div>

        {/* Back Link */}
        <div className='text-center'>
          <button
            onClick={() => {
              setShowResetPassword(false);
              setResetCode("");
              setNewPassword("");
              setError("");
            }}
            className='text-white/60 text-sm hover:text-white/80 transition-colors'
          >
            ← Wróć do logowania
          </button>
        </div>
      </div>
    );
  }

  // Jeśli pokazujemy formularz 2FA
  if (showTwoFactor) {
    const handleTwoFactorSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError("");

      if (twoFactorCode.length !== 6) {
        setError("Kod musi mieć 6 cyfr");
        return;
      }

      setLoading(true);

      try {
        // Weryfikuj kod 2FA
        const verifyRes = await fetch("/api/auth/verify-2fa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code: twoFactorCode }),
        });

        if (!verifyRes.ok) {
          const data = await verifyRes.json();
          setError(data.error || "Nieprawidłowy kod");
          setLoading(false);
          return;
        }

        // Kod poprawny - zaloguj
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          setError("Błąd logowania. Spróbuj ponownie.");
        } else {
          router.push("/dashboard");
        }
      } catch {
        setError("Wystąpił błąd");
      } finally {
        setLoading(false);
      }
    };

    const handleResend2FA = async () => {
      if (resendTimer > 0) return;
      setLoading(true);
      try {
        await fetch("/api/auth/check-2fa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        setResendTimer(60);
        showToast("Kod wysłany ponownie", "success");
      } catch {
        setError("Nie udało się wysłać kodu");
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="w-full max-w-md space-y-6 md:space-y-8">
        <Link
          href="/"
          className="inline-block text-2xl md:text-3xl font-bold text-white tracking-[0.3em] font-[family-name:var(--font-heading)]"
        >
          Apollon Parties
        </Link>

        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            Weryfikacja dwuskładnikowa
          </h1>
          <p className="text-white/60">
            Wysłaliśmy kod weryfikacyjny na adres{" "}
            <span className="text-white font-semibold">{email}</span>
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/20 border border-red-500/30 rounded text-red-300 text-sm">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleTwoFactorSubmit}>
          <div className="space-y-2">
            <label className="text-sm text-white/80 uppercase tracking-wider">
              Kod 2FA
            </label>
            <input
              type="text"
              placeholder="000000"
              value={twoFactorCode}
              onChange={(e) =>
                setTwoFactorCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              disabled={loading}
              maxLength={6}
              autoFocus
              className="w-full px-0 py-3 bg-transparent border-b border-white/20 text-white text-2xl text-center tracking-[0.5em] placeholder:text-white/30 focus:border-white focus:outline-none transition-colors disabled:opacity-50"
            />
            <p className="text-xs text-white/40 mt-1 text-center">
              Wprowadź 6-cyfrowy kod z emaila
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || twoFactorCode.length !== 6}
            className="w-full py-4 bg-white text-black font-semibold uppercase tracking-wider hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Weryfikacja..." : "Zaloguj się"}
          </button>
        </form>

        <div className="text-center space-y-3">
          <p className="text-white/60 text-sm">Nie otrzymałeś kodu?</p>
          {resendTimer > 0 ? (
            <p className="text-white/40 text-sm">
              Ponownie wyślij za {resendTimer}s
            </p>
          ) : (
            <button
              onClick={handleResend2FA}
              disabled={loading}
              className="text-white font-semibold hover:underline disabled:opacity-50"
            >
              Wyślij kod ponownie
            </button>
          )}
        </div>

        <div className="text-center">
          <button
            onClick={() => {
              setShowTwoFactor(false);
              setTwoFactorCode("");
              setError("");
            }}
            className="text-white/60 text-sm hover:text-white/80 transition-colors"
          >
            ← Wróć do logowania
          </button>
        </div>
      </div>
    );
  }

  // Jeśli pokazujemy formularz weryfikacji
  if (showVerification) {
    return (
      <div className='w-full max-w-md space-y-6 md:space-y-8'>
        {/* Logo */}
        <Link
          href='/'
          className='inline-block text-2xl md:text-3xl font-bold text-white tracking-[0.3em] font-[family-name:var(--font-heading)]'
        >
          Apollon Parties
        </Link>

        {/* Header */}
        <div className='space-y-2'>
          <h1 className='text-3xl md:text-4xl font-bold text-white'>
            Potwierdź swój email
          </h1>
          <p className='text-white/60'>
            Twoje konto nie zostało jeszcze zweryfikowane. Wysłaliśmy kod
            weryfikacyjny na adres{" "}
            <span className='text-white font-semibold'>{email}</span>
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className='p-4 bg-red-500/20 border border-red-500/30 rounded text-red-300 text-sm'>
            {error}
          </div>
        )}

        {/* Verification Form */}
        <form className='space-y-6' onSubmit={handleVerification}>
          <div className='space-y-2'>
            <label className='text-sm text-white/80 uppercase tracking-wider'>
              Kod weryfikacyjny
            </label>
            <input
              type='text'
              placeholder='000000'
              value={verificationCode}
              onChange={(e) =>
                setVerificationCode(
                  e.target.value.replace(/\D/g, "").slice(0, 6),
                )
              }
              disabled={loading}
              maxLength={6}
              className='w-full px-0 py-3 bg-transparent border-b border-white/20 text-white text-2xl text-center tracking-[0.5em] placeholder:text-white/30 focus:border-white focus:outline-none transition-colors disabled:opacity-50'
            />
            <p className='text-xs text-white/40 mt-1 text-center'>
              Wprowadź 6-cyfrowy kod z emaila
            </p>
          </div>

          <button
            type='submit'
            disabled={loading || verificationCode.length !== 6}
            className='w-full py-4 bg-white text-black font-semibold uppercase tracking-wider hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {loading ? "Weryfikacja..." : "Zweryfikuj email"}
          </button>
        </form>

        {/* Resend Code */}
        <div className='text-center space-y-3'>
          <p className='text-white/60 text-sm'>Nie otrzymałeś kodu?</p>
          {resendTimer > 0 ? (
            <p className='text-white/40 text-sm'>
              Ponownie wyślij za {resendTimer}s
            </p>
          ) : (
            <button
              onClick={handleResendCode}
              disabled={loading}
              className='text-white font-semibold hover:underline disabled:opacity-50'
            >
              Wyślij kod ponownie
            </button>
          )}
        </div>

        {/* Back Link */}
        <div className='text-center'>
          <button
            onClick={() => {
              setShowVerification(false);
              setVerificationCode("");
              setError("");
            }}
            className='text-white/60 text-sm hover:text-white/80 transition-colors'
          >
            ← Wróć do logowania
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='w-full max-w-md space-y-6 md:space-y-8'>
      {/* Logo */}
      <Link
        href='/'
        className='inline-block text-2xl md:text-3xl font-bold text-white tracking-[0.3em] font-[family-name:var(--font-heading)]'
      >
        <Logo fill='white' size={150} />
      </Link>

      {/* Header */}
      <div className='space-y-2'>
        <h1 className='text-3xl md:text-4xl font-bold text-white'>
          Witaj ponownie
        </h1>
        <p className='text-white/60'>
          Wprowadź dane aby uzyskać dostęp do ekskluzywnych wydarzeń
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className='p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-sm'>
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className='space-y-6'>
        {/* Email */}
        <div className='space-y-2'>
          <label className='text-sm text-white/80 uppercase tracking-wider'>
            Adres email
          </label>
          <input
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='twoj@email.com'
            required
            className='w-full px-0 py-3 bg-transparent border-b border-white/20 text-white placeholder:text-white/30 focus:border-white focus:outline-none transition-colors'
          />
        </div>

        {/* Password */}
        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <label className='text-sm text-white/80 uppercase tracking-wider'>
              Hasło
            </label>
          </div>
          <div className='relative'>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='••••••••'
              required
              className='w-full px-0 py-3 bg-transparent border-b border-white/20 text-white placeholder:text-white/30 focus:border-white focus:outline-none transition-colors'
            />
            <button
              type='button'
              onClick={() => setShowPassword(!showPassword)}
              className='absolute right-0 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors'
            >
              <svg
                className='w-5 h-5'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                {showPassword ? (
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21'
                  />
                ) : (
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
                  />
                )}
              </svg>
            </button>
          </div>
          <div className='text-right mt-2'>
            <button
              type='button'
              onClick={(e) => {
                e.preventDefault();
                handleForgotPassword(e);
              }}
              className='text-xs text-white/40 hover:text-white/60 transition-colors'
            >
              Zapomniałeś hasła?
            </button>
          </div>
        </div>

        {/* Remember Me */}
        <div className='flex items-center gap-3'>
          <input
            type='checkbox'
            id='rememberMe'
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className='w-4 h-4 bg-transparent border border-white/20 checked:bg-white checked:border-white focus:ring-0 focus:ring-offset-0 cursor-pointer'
          />
          <label
            htmlFor='rememberMe'
            className='text-sm text-white/60 cursor-pointer select-none'
          >
            Zapamiętaj mnie
          </label>
        </div>

        {/* Submit Button */}
        <button
          type='submit'
          disabled={loading}
          className='w-full py-4 bg-white text-black font-semibold uppercase tracking-wider hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
        >
          {loading ? "Logowanie..." : "Zaloguj się"}
        </button>

        {/* Divider */}
        <div className='flex items-center gap-4'>
          <div className='flex-1 h-px bg-white/10' />
          <span className='text-white/40 text-sm'>LUB</span>
          <div className='flex-1 h-px bg-white/10' />
        </div>

        {/* Social Login */}
        <div className='space-y-3'>
          <button
            type='button'
            onClick={handleGoogleSignIn}
            className='w-full py-3 border border-white/20 text-white text-sm hover:bg-white/5 transition-colors flex items-center justify-center gap-3'
          >
            <svg className='w-5 h-5' viewBox='0 0 24 24' fill='currentColor'>
              <path
                d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
                fill='#4285F4'
              />
              <path
                d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
                fill='#34A853'
              />
              <path
                d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
                fill='#FBBC05'
              />
              <path
                d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
                fill='#EA4335'
              />
            </svg>
            Kontynuuj z Google
          </button>
        </div>
      </form>

      {/* Sign Up Link */}
      <div className='text-center'>
        <span className='text-white/60'>Jesteś nowy w Apollon Parties? </span>
        <Link
          href='/register'
          className='text-white font-semibold hover:underline'
        >
          Utwórz konto
        </Link>
      </div>

      {/* Footer Links */}
      <div className='flex items-center justify-center gap-8 text-sm text-white/40'>
        <Link
          href='/polityka-prywatnosci'
          className='hover:text-white/60 transition-colors'
        >
          Polityka prywatności
        </Link>
        <Link
          href='/regulamin'
          className='hover:text-white/60 transition-colors'
        >
          Regulamin
        </Link>
        <Link href='/pomoc' className='hover:text-white/60 transition-colors'>
          Pomoc
        </Link>
      </div>
    </div>
  );
};
