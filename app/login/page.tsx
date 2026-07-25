"use client";

import { ArrowRight, Eye, EyeOff, Feather, LockKeyhole, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

function safeNextPath() {
  if (typeof window === "undefined") return "/";
  const next = new URLSearchParams(window.location.search).get("next");
  return next?.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setEmail(window.localStorage.getItem("hongshu-login-email") || "");
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "登录失败，请稍后再试。");

      if (rememberEmail) window.localStorage.setItem("hongshu-login-email", email.trim());
      else window.localStorage.removeItem("hongshu-login-email");
      window.location.assign(safeNextPath());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "登录失败，请稍后再试。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-story" aria-label="红薯生长局介绍">
        <div className="login-brand">
          <span><Feather size={21} /></span>
          <div><strong>红薯生长局</strong><small>HONGSHU GROWTH STUDIO</small></div>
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
          <div className="login-mobile-brand"><Feather size={18} /> 红薯生长局</div>
          <span className="login-welcome">WELCOME BACK</span>
          <h2>欢迎回来</h2>
          <p className="login-intro">登录你的创作工作台，继续把灵感变成作品。</p>

          <form onSubmit={submit}>
            <label className="login-field">
              <span>登录邮箱</span>
              <div><Mail size={18} /><input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="请输入管理员邮箱" required /></div>
            </label>
            <label className="login-field">
              <span>登录密码</span>
              <div>
                <LockKeyhole size={18} />
                <input type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="请输入登录密码" required />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "隐藏密码" : "显示密码"}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            <label className="remember-email">
              <input type="checkbox" checked={rememberEmail} onChange={(event) => setRememberEmail(event.target.checked)} />
              <span>记住我的邮箱</span>
            </label>

            {error && <div className="login-error" role="alert">{error}</div>}

            <button className="login-submit" type="submit" disabled={submitting}>
              {submitting ? "正在登录…" : "进入工作台"} {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-security"><ShieldCheck size={16} /><span>安全登录 · 会话信息仅保存在加密 Cookie 中</span></div>
        </div>
        <p className="login-copyright">© 2026 红薯生长局 · hongshugrowth.com</p>
      </section>
    </main>
  );
}
