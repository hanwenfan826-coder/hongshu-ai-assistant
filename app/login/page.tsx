"use client";

import {
  ArrowRight, Eye, EyeOff, LockKeyhole, Mail,
  ShieldCheck, Sparkles, UserRound,
} from "lucide-react";
import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";

function safeNextPath() {
  if (typeof window === "undefined") return "/";
  const next = new URLSearchParams(window.location.search).get("next");
  return next?.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setEmail(window.localStorage.getItem("hongshu-login-email") || "");
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "confirmation") {
      setError("邮箱确认链接无效或已过期，请重新注册。");
    }
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (mode === "signup" && password !== confirmPassword) {
      setError("两次输入的密码不一致。");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const result = await response.json() as {
        error?: string;
        signedIn?: boolean;
        message?: string;
      };
      if (!response.ok) {
        throw new Error(result.error || `${mode === "login" ? "登录" : "注册"}失败，请稍后再试。`);
      }

      if (rememberEmail) window.localStorage.setItem("hongshu-login-email", email.trim());
      else window.localStorage.removeItem("hongshu-login-email");

      if (mode === "login" || result.signedIn) {
        window.location.assign(safeNextPath());
      } else {
        setSuccess(result.message || "注册成功，请打开邮箱确认后再登录。");
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "请求失败，请稍后再试。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-story" aria-label="红薯苗介绍">
        <div className="login-brand">
          <span><Image src="/hongshumiao-logo.png" alt="红薯苗 Logo" width={44} height={44} priority /></span>
          <div><strong>红薯苗</strong><small>HONGSHU MIAO</small></div>
        </div>
        <div className="login-story-copy">
          <span className="login-kicker"><Sparkles size={14} /> CREATOR WORKSPACE</span>
          <h1>让每一个好想法，<br /><em>都有机会被看见。</em></h1>
          <p>从灵感、创作到复盘，把你的内容生意认真安放在一个地方。</p>
        </div>
        <div className="login-art" aria-hidden="true">
          <div className="login-sun" />
          <div className="login-note">
            <span>今日灵感</span>
            <strong>慢慢来，<br />也会走很远。</strong>
            <i>✦</i>
          </div>
          <div className="login-leaf login-leaf-one" />
          <div className="login-leaf login-leaf-two" />
        </div>
        <p className="login-quote">“内容不是追赶热点，而是长期表达你相信的生活。”</p>
      </section>

      <section className="login-panel">
        <div className="login-form-wrap">
          <div className="login-mobile-brand">
            <Image src="/hongshumiao-logo.png" alt="" width={24} height={24} />
            红薯苗
          </div>
          <span className="login-welcome">{mode === "login" ? "WELCOME BACK" : "CREATE ACCOUNT"}</span>
          <h2>{mode === "login" ? "欢迎回来" : "创建账号"}</h2>
          <p className="login-intro">
            {mode === "login"
              ? "登录你的创作工作台，继续把灵感变成作品。"
              : "注册独立账号，你的内容将与其他用户完全隔离。"}
          </p>

          <form onSubmit={submit}>
            {mode === "signup" && (
              <label className="login-field">
                <span>你的昵称</span>
                <div>
                  <UserRound size={18} />
                  <input value={name} onChange={(event) => setName(event.target.value)} placeholder="请输入昵称" maxLength={24} required />
                </div>
              </label>
            )}
            <label className="login-field">
              <span>登录邮箱</span>
              <div>
                <Mail size={18} />
                <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="请输入邮箱" required />
              </div>
            </label>
            <label className="login-field">
              <span>{mode === "login" ? "登录密码" : "设置密码"}</span>
              <div>
                <LockKeyhole size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={mode === "login" ? "请输入登录密码" : "至少 8 位密码"}
                  minLength={8}
                  required
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "隐藏密码" : "显示密码"}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            {mode === "signup" && (
              <label className="login-field">
                <span>确认密码</span>
                <div>
                  <LockKeyhole size={18} />
                  <input type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="请再次输入密码" minLength={8} required />
                </div>
              </label>
            )}

            {mode === "login" && (
              <label className="remember-email">
                <input type="checkbox" checked={rememberEmail} onChange={(event) => setRememberEmail(event.target.checked)} />
                <span>记住我的邮箱</span>
              </label>
            )}

            {error && <div className="login-error" role="alert">{error}</div>}
            {success && <div className="login-success" role="status">{success}</div>}

            <button className="login-submit" type="submit" disabled={submitting}>
              {submitting ? "正在处理…" : mode === "login" ? "进入工作台" : "创建云端账号"}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <button
            type="button"
            className="login-switch"
            onClick={() => {
              setMode((value) => value === "login" ? "signup" : "login");
              setError("");
              setSuccess("");
            }}
          >
            {mode === "login" ? "还没有账号？立即注册" : "已经有账号？返回登录"}
          </button>
          <div className="login-security"><ShieldCheck size={16} /><span>安全登录 · 会话由 Supabase Auth 加密管理</span></div>
        </div>
        <p className="login-copyright">© 2026 红薯苗 · hongshugrowth.com</p>
      </section>
    </main>
  );
}
