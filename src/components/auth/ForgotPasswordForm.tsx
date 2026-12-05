"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

type Method = "email" | "sms";

export function ForgotPasswordForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [method, setMethod] = useState<Method>("email");

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [devCode, setDevCode] = useState("");
  const [phoneMasked, setPhoneMasked] = useState("");

  function resetFeedback() {
    setError("");
    setMessage("");
    setDevResetUrl("");
    setDevCode("");
  }

  async function onEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    resetFeedback();
    try {
      const res = await fetch("/api/auth/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Не удалось отправить письмо");
        return;
      }
      setMessage(data.message || "Проверьте почту — мы отправили ссылку.");
      if (data.devResetUrl) setDevResetUrl(String(data.devResetUrl));
    } catch {
      setError("Ошибка сети. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  async function sendSmsCode() {
    setLoading(true);
    resetFeedback();
    try {
      const res = await fetch("/api/auth/password/forgot-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Не удалось отправить SMS");
        return;
      }
      setCodeSent(true);
      setPhoneMasked(data.phoneMasked || "");
      setMessage(data.message || "Код отправлен.");
      if (data.devCode) setDevCode(String(data.devCode));
    } catch {
      setError("Ошибка сети при отправке SMS");
    } finally {
      setLoading(false);
    }
  }

  async function onSmsSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!codeSent) {
      await sendSmsCode();
      return;
    }

    setLoading(true);
    resetFeedback();
    try {
      const res = await fetch("/api/auth/password/reset-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Не удалось обновить пароль");
        return;
      }
      await refresh();
      router.push("/cabinet");
    } catch {
      setError("Ошибка сети. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ved-glass mx-auto flex w-full max-w-md flex-col gap-4 border border-white/10 p-6 md:p-8">
      <h1 className="text-lg font-light uppercase tracking-[0.2em] text-white">
        Восстановление пароля
      </h1>
      <p className="text-sm text-white/50">
        Выберите способ: ссылка на email или код в SMS.
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setMethod("email");
            resetFeedback();
          }}
          className={`border px-3 py-2 text-[11px] uppercase tracking-[0.2em] transition ${
            method === "email"
              ? "border-white bg-white text-ved-navy"
              : "border-white/30 text-white/70 hover:border-white/60"
          }`}
        >
          Email
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod("sms");
            resetFeedback();
          }}
          className={`border px-3 py-2 text-[11px] uppercase tracking-[0.2em] transition ${
            method === "sms"
              ? "border-white bg-white text-ved-navy"
              : "border-white/30 text-white/70 hover:border-white/60"
          }`}
        >
          SMS
        </button>
      </div>

      {method === "email" ? (
        <form onSubmit={onEmailSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="ved-select"
            autoComplete="email"
            autoFocus
            required
          />
          {error && <p className="text-sm text-red-300">{error}</p>}
          {message && <p className="text-sm text-white/70">{message}</p>}
          {devResetUrl && (
            <p className="break-all border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-sm text-amber-100">
              Dev-ссылка:{" "}
              <a href={devResetUrl} className="underline underline-offset-2">
                {devResetUrl}
              </a>
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="border border-white px-6 py-3 text-xs uppercase tracking-[0.25em] text-white transition hover:bg-white hover:text-ved-navy disabled:opacity-50"
          >
            {loading ? "..." : "Отправить ссылку"}
          </button>
        </form>
      ) : (
        <form onSubmit={onSmsSubmit} className="flex flex-col gap-4">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+7 XXX XXX-XX-XX"
            className="ved-select"
            autoComplete="tel"
            autoFocus
            required
          />
          {codeSent && (
            <>
              <input
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Код из SMS"
                className="ved-select"
                autoComplete="one-time-code"
                required
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Новый пароль (от 7 символов)"
                className="ved-select"
                autoComplete="new-password"
                minLength={7}
                required
              />
            </>
          )}
          {phoneMasked && (
            <p className="text-xs text-white/45">Код отправлен на {phoneMasked}</p>
          )}
          {devCode && (
            <p className="border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-sm text-amber-100">
              Dev-код: {devCode}
            </p>
          )}
          {error && <p className="text-sm text-red-300">{error}</p>}
          {message && <p className="text-sm text-white/70">{message}</p>}
          <button
            type="submit"
            disabled={loading}
            className="border border-white px-6 py-3 text-xs uppercase tracking-[0.25em] text-white transition hover:bg-white hover:text-ved-navy disabled:opacity-50"
          >
            {loading
              ? "..."
              : codeSent
                ? "Сохранить пароль"
                : "Получить код"}
          </button>
          {codeSent && (
            <button
              type="button"
              disabled={loading}
              onClick={() => void sendSmsCode()}
              className="text-xs uppercase tracking-[0.2em] text-white/45 transition hover:text-white disabled:opacity-50"
            >
              Отправить код ещё раз
            </button>
          )}
        </form>
      )}

      <p className="text-center text-xs text-white/45">
        Вспомнили пароль?{" "}
        <Link
          href="/login"
          className="text-white underline-offset-4 hover:underline"
        >
          Войти
        </Link>
      </p>
    </div>
  );
}
