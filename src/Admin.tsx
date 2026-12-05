import React, { useEffect, useRef, useState } from "react";
import {
  PREFIXES,
  PrefixKey,
  WEDDING,
  buildDisplayName,
  buildGreeting,
  buildInviteLink,
  buildInviteMessage,
  cleanGuestName,
} from "./wedding";

type Generated = {
  prefix: PrefixKey;
  name: string;
  displayName: string;
  link: string;
  message: string;
};

export default function Admin() {
  const [prefix, setPrefix] = useState<PrefixKey>("mr");
  const [guestName, setGuestName] = useState("");
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const livePreview = buildDisplayName(prefix, guestName);
  const isStale =
    generated !== null &&
    (generated.prefix !== prefix || generated.name !== cleanGuestName(guestName));

  const showToast = (text: string) => {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2200);
  };

  const handleGenerate = (e?: React.FormEvent) => {
    e?.preventDefault();
    const name = cleanGuestName(guestName);
    if (!name) {
      setError("Please enter a guest name.");
      return;
    }
    setError("");
    const displayName = buildDisplayName(prefix, name);
    const link = buildInviteLink(window.location.origin, prefix, name);
    setGenerated({ prefix, name, displayName, link, message: buildInviteMessage(displayName, link) });
  };

  const copy = async (text: string, successText: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers / non-HTTPS contexts without the async clipboard API
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (!ok) {
        showToast("Copy failed – please copy manually.");
        return;
      }
    }
    showToast(successText);
  };

  const copyDisabled = !generated;
  const secondaryBtn =
    "flex-1 p-3 rounded-full font-bold text-xs uppercase tracking-widest transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <div className="h-[100dvh] bg-theme-50 flex flex-col p-4 md:p-8 font-montserrat overflow-y-auto py-8 w-full">
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-theme-200 w-full max-w-2xl m-auto shrink-0">
        <h1 className="text-2xl md:text-3xl font-cinzel text-theme-900 mb-1 text-center font-bold">
          Invitation Link Generator
        </h1>
        <p className="text-center text-stone-500 mb-8 font-playball text-xl">
          {WEDDING.groomName} & {WEDDING.brideName}
        </p>

        <form className="space-y-6" onSubmit={handleGenerate}>
          <div className="flex flex-col gap-2">
            <label htmlFor="prefix" className="text-xs font-bold text-stone-600 uppercase tracking-widest">
              Select Prefix
            </label>
            <select
              id="prefix"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value as PrefixKey)}
              className="w-full p-3 border border-theme-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-theme-500 bg-white"
            >
              {PREFIXES.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="guestName" className="text-xs font-bold text-stone-600 uppercase tracking-widest">
              Guest Name
            </label>
            <input
              id="guestName"
              type="text"
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Sanjaya"
              className="w-full p-3 border border-theme-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-theme-500"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            {livePreview && (
              <p className="text-sm text-stone-500">
                Greeting preview: <span className="font-semibold text-theme-800">{buildGreeting(livePreview)}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-theme-800 text-white p-4 rounded-full font-bold uppercase tracking-widest hover:bg-theme-900 transition-colors shadow-md"
          >
            Generate Link
          </button>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={copyDisabled}
              onClick={() => generated && copy(generated.link, "Link copied!")}
              className={`${secondaryBtn} bg-stone-200 text-stone-800 hover:bg-stone-300`}
            >
              Copy Link Only
            </button>
            <button
              type="button"
              disabled={copyDisabled}
              onClick={() => generated && copy(generated.message, "Message copied!")}
              className={`${secondaryBtn} bg-theme-600 text-white hover:bg-theme-700`}
            >
              Copy Full Message
            </button>
          </div>
        </form>

        {generated && (
          <div className="mt-8 pt-8 border-t border-theme-200 space-y-6">
            {isStale && (
              <p className="text-sm bg-gold-100 text-gold-600 border border-gold-200 rounded-lg p-3">
                The prefix or name changed. Click <strong>Generate Link</strong> again to update the link and message
                below.
              </p>
            )}

            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-stone-600 uppercase tracking-widest">Generated Link</span>
              <a
                href={generated.link}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-stone-100 rounded-lg break-all text-sm font-mono text-theme-700 underline-offset-2 hover:underline"
              >
                {generated.link}
              </a>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-stone-600 uppercase tracking-widest">Message Preview</span>
              <div className="p-4 bg-stone-50 rounded-lg text-sm text-stone-700 whitespace-pre-wrap border border-stone-200 leading-relaxed">
                {generated.message}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-theme-900 text-white text-sm font-semibold px-5 py-3 rounded-full shadow-lg transition-all duration-300 ${
          toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        {toast}
      </div>
    </div>
  );
}
