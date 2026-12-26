"use client";
import { useEffect, useRef, useState } from "react";

export default function AccountDialog({ user, onClose, onChange, onLibrary, getGuestId, asPage = false, initialMode = "login" }) {
  const dialog = useRef(null);
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (asPage) return;
    const element = dialog.current;
    element.showModal();
    return () => { if (element.open) element.close(); };
  }, [asPage]);
  async function submit(event) {
    event.preventDefault();
    setError(""); setBusy(true);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json", "x-client-id": getGuestId() },
        body: JSON.stringify({ mode, email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      onChange(data.user);
    } catch (err) { setError(err.message || "Please try again."); }
    finally { setBusy(false); }
  }
  async function signOut() {
    setError(""); setBusy(true);
    try {
      const response = await fetch("/api/auth", { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to sign out. Please try again.");
      onChange(null);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  const Container = asPage ? "section" : "dialog";
  return <Container ref={dialog} className={asPage ? "account-page-card" : "account-dialog"} onClose={asPage ? undefined : onClose}
    onClick={event => { if (!asPage && event.target === dialog.current) dialog.current.close(); }}>
    <div className="account-content">
      {!asPage && <button type="button" className="account-close" aria-label="Close account dialog" onClick={() => dialog.current.close()}>×</button>}
      <div className="account-kicker">CODELUME LEARN</div>
      {user ? <>
        <h2> Your account</h2>
        <p className="account-description">Signed in as {user.email}</p>
        {error && <p className="account-error" role="alert">{error}</p>}
        <button className="btn-primary w-full mt-6" onClick={onLibrary}>Open My Library</button>
        <button className="btn-ghost w-full mt-3" disabled={busy} onClick={signOut}>Sign out</button>
      </> : <>
        <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
        <p className="account-description">{mode === "login" ? "Sign in to access your library and learning progress." : "Save your progress and access your library across devices."}</p>
        <form onSubmit={submit} className="account-form">
          <label>Email address<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={10} maxLength={128} required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 10 characters" /></label>
          {error && <p className="account-error" role="alert">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
        </form>
        <p className="account-switch">{mode === "login" ? "New to CodeLume?" : "Already have an account?"}{" "}
          {asPage ? <a href={mode === "login" ? "/create-account" : "/sign-in"}>{mode === "login" ? "Create an account" : "Sign in"}</a> : <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>}
        </p>
      </>}
    </div>
  </Container>;
}
