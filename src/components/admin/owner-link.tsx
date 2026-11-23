"use client";

import { Check, Copy, LogIn } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

/**
 * Generates the single-use link on demand and shows it once. Opening it in
 * this same window would replace the superadmin session, so the copy says to
 * use a private window.
 */
export function OwnerLink({
  generate,
}: {
  generate: () => Promise<{ ok: true; url: string; ownerName: string } | { ok: false; error: string }>;
}) {
  const [result, setResult] = useState<{ url: string; ownerName: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            setCopied(false);
            const r = await generate();
            if (r.ok) setResult({ url: r.url, ownerName: r.ownerName });
            else setError(r.error);
          })
        }
      >
        <LogIn className="size-4" aria-hidden />
        {pending ? "Generando…" : "Entrar como el local"}
      </Button>
      {error && <p className="text-sm text-danger">{error}</p>}
      {result && (
        <div className="rounded-xl border border-ink-200 bg-surface p-3 text-sm">
          <p className="text-ink-700">
            Link de un solo uso para entrar como <b>{result.ownerName}</b>. Abrilo en una ventana de incógnito: en
            esta ventana te cerraría la sesión de superadmin.
          </p>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(result.url);
              setCopied(true);
            }}
            className="mt-2 flex min-h-touch items-center gap-2 rounded-lg bg-[#241b14] px-3 text-sm font-semibold text-[#f1ebdd]"
          >
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied ? "Copiado" : "Copiar el link"}
          </button>
        </div>
      )}
    </div>
  );
}
