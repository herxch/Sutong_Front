import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./BrochureGate.module.css";

const MESSAGES = {
  badEmail: "Please enter a valid email address.",
  blocked: "We can't send brochures to this address. Please contact us.",
  tooMany: "Too many codes requested. Please wait a few minutes and try again.",
  busy: "We can't send codes right now. Please try again later.",
  mailFailed: "We couldn't send the email. Please try again in a moment.",
  offline: "We couldn't reach our server. Please try again in a moment.",
  failed: "Something went wrong. Please try again.",
  wrongCode: "That code isn't right.",
  expired: "This code has expired. Ask for a new one below.",
  tooManyTries: "Too many wrong tries. Ask for a new code below.",
};
const message = (code) => MESSAGES[code] || MESSAGES.failed;

const RESEND_AFTER_S = 30;

/**
 * What a visitor sees instead of the brochure until they have verified an
 * email: the address, then the 6-digit code we send to it. Any address that
 * receives the code gets in (Robert, 2026-12-02). One check covers every
 * brochure on this device for 90 days.
 */
const BrochureGate = ({ brochure, access }) => {
  const [step, setStep] = useState("email"); // email | code
  const [address, setAddress] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [wait, setWait] = useState(0);
  const codeRef = useRef(null);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  const send = async (e) => {
    e?.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const err = await access.requestCode(address.trim());
    setBusy(false);
    if (err) {
      setError(message(err));
      return;
    }
    setCode("");
    setStep("code");
    setWait(RESEND_AFTER_S);
  };

  const check = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const err = await access.verify(address.trim(), code.trim());
    setBusy(false);
    if (!err) return; // the page swaps to the brochure
    let text = message(err.code);
    if (err.code === "wrongCode" && Number.isInteger(err.left))
      text += ` ${err.left} ${err.left === 1 ? "try" : "tries"} left.`;
    setError(text);
  };

  if (access.status === "checking")
    return (
      <section className={styles.wrapper}>
        <p className={styles.quiet}>Loading…</p>
      </section>
    );

  if (access.status === "offline")
    return (
      <section className={styles.wrapper}>
        <div className={styles.card}>
          <h1 className={styles.heading}>{brochure.title}</h1>
          <p className={styles.text}>
            We couldn't reach our brochure server just now. Please try again in a
            moment.
          </p>
          <button type="button" className={styles.button} onClick={access.retry}>
            Try again
          </button>
        </div>
      </section>
    );

  return (
    <section className={styles.wrapper}>
      <div className={styles.card}>
        <p className={styles.kicker}>Brochure</p>
        <h1 className={styles.heading}>{brochure.title}</h1>

        {step === "email" ? (
          <form onSubmit={send} noValidate>
            <p className={styles.text}>
              Enter your email and we'll send you a 6-digit code. One check opens
              every brochure on this device for 90 days.
            </p>
            <label className={styles.label} htmlFor="brochure-email">
              Email
            </label>
            <input
              id="brochure-email"
              className={styles.input}
              type="email"
              autoComplete="email"
              inputMode="email"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              maxLength={254}
              required
            />
            {error && <p className={styles.error}>{error}</p>}
            <button
              type="submit"
              className={styles.button}
              disabled={busy || !address.trim()}
            >
              {busy ? "Sending…" : "Send code"}
            </button>
          </form>
        ) : (
          <form onSubmit={check} noValidate>
            <p className={styles.text}>
              We sent a code to <strong>{address.trim()}</strong>. It expires in 10
              minutes. Check your spam folder if it doesn't arrive.
            </p>
            <label className={styles.label} htmlFor="brochure-code">
              Code
            </label>
            <input
              id="brochure-code"
              ref={codeRef}
              className={`${styles.input} ${styles.code}`}
              type="text"
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]*"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              maxLength={6}
              required
            />
            {error && <p className={styles.error}>{error}</p>}
            <button
              type="submit"
              className={styles.button}
              disabled={busy || code.length !== 6}
            >
              {busy ? "Checking…" : "View brochure"}
            </button>
            <div className={styles.links}>
              <button
                type="button"
                className={styles.link}
                disabled={busy || wait > 0}
                onClick={send}
              >
                {wait > 0 ? `Send a new code (${wait}s)` : "Send a new code"}
              </button>
              <button
                type="button"
                className={styles.link}
                onClick={() => {
                  setStep("email");
                  setError(null);
                }}
              >
                Use a different email
              </button>
            </div>
          </form>
        )}

        <p className={styles.fine}>
          We use your email only to send this code and to know who reads our
          brochures. Questions? <Link to="/contact">Contact us</Link>.
        </p>
      </div>
    </section>
  );
};

/** The line under an open brochure: whose check this is, and a way out. */
export const SignedInAs = ({ email, onSignOut }) => (
  <p className={styles.signedIn}>
    Viewing as {email} ·{" "}
    <button type="button" className={styles.link} onClick={onSignOut}>
      Not you?
    </button>
  </p>
);

export default BrochureGate;
