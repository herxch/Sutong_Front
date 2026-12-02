import { useCallback, useEffect, useRef, useState } from "react";
import { BROCHURE_API, brochureAssetUrl } from "../config/brochureAccess";

/**
 * Whether this browser may see the brochures, and the means to get there.
 *
 * After the email check the server hands back a device token, kept in
 * localStorage for its 90 days. Each visit trades it at /access for an asset
 * token good for 4 hours, which rides in the query string of every page image
 * and PDF (an <img> cannot send a header). The asset token is renewed a few
 * minutes before it runs out, so a reader who leaves the tab open keeps going.
 *
 * status: "checking" | "gate" | "ready" | "offline"
 *   offline = the server could not be reached; not the same as "not verified",
 *   and the page says so rather than asking for an email again.
 */
const STORE = "sutong.brochureAccess";
const RENEW_EARLY_MS = 5 * 60_000;

const readStore = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE) || "null");
    return v && typeof v.token === "string" ? v : null;
  } catch {
    return null;
  }
};
const writeStore = (v) => {
  try {
    if (v) localStorage.setItem(STORE, JSON.stringify(v));
    else localStorage.removeItem(STORE);
  } catch {
    // Private mode or storage blocked: the check then lasts this visit only.
  }
};

/** POST JSON to the gate; resolves to { ok, status, body }. */
async function post(path, payload) {
  const res = await fetch(`${BROCHURE_API}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

export default function useBrochureAccess() {
  const [status, setStatus] = useState("checking");
  const [email, setEmail] = useState(null);
  const [assetToken, setAssetToken] = useState(null);
  // Held when storage is unavailable, so a verified visitor is not asked again
  // on the next brochure of the same visit.
  const memory = useRef(null);
  const timer = useRef(null);

  const access = useCallback(async () => {
    clearTimeout(timer.current);
    const stored = readStore() ?? memory.current;
    if (!stored) {
      setStatus("gate");
      return;
    }
    let res;
    try {
      res = await fetch(`${BROCHURE_API}/access`, {
        headers: { Authorization: `Bearer ${stored.token}`, Accept: "application/json" },
      });
    } catch {
      setStatus("offline");
      return;
    }
    if (res.status === 401) {
      writeStore(null);
      memory.current = null;
      setStatus("gate");
      return;
    }
    if (!res.ok) {
      setStatus("offline");
      return;
    }
    const body = await res.json();
    setAssetToken(body.assetToken);
    setEmail(body.email);
    setStatus("ready");
    const left = new Date(body.expiresAt).getTime() - Date.now() - RENEW_EARLY_MS;
    timer.current = setTimeout(access, Math.max(60_000, left));
  }, []);

  useEffect(() => {
    access();
    return () => clearTimeout(timer.current);
  }, [access]);

  /** Ask for a code. Resolves to null, or an error code from the server. */
  const requestCode = useCallback(async (address) => {
    try {
      const r = await post("code", { email: address });
      return r.ok ? null : r.body.code || (r.status === 429 ? "tooMany" : "failed");
    } catch {
      return "offline";
    }
  }, []);

  /** Check a code. Resolves to null when let in, or { code, left }. */
  const verify = useCallback(
    async (address, code) => {
      let r;
      try {
        r = await post("verify", { email: address, code });
      } catch {
        return { code: "offline" };
      }
      if (!r.ok) return { code: r.body.code || "failed", left: r.body.left };
      const stored = { token: r.body.token, email: r.body.email };
      memory.current = stored;
      writeStore(stored);
      await access();
      return null;
    },
    [access]
  );

  const signOut = useCallback(() => {
    clearTimeout(timer.current);
    writeStore(null);
    memory.current = null;
    setAssetToken(null);
    setEmail(null);
    setStatus("gate");
  }, []);

  const asset = useCallback(
    (path, downloadName) => brochureAssetUrl(path, assetToken, downloadName),
    [assetToken]
  );

  return { status, email, asset, requestCode, verify, signOut, retry: access };
}
