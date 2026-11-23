"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";

/**
 * Sends the customer to WhatsApp — automatically, with a manual fallback
 * button, because mobile browsers don't reliably allow a programmatic
 * cross-app navigation that isn't tied to a fresh tap. The order already
 * exists on the board either way; this is only about getting the message
 * into the shop's hands.
 */
export function WhatsAppRedirect({
  orderId,
  waUrl,
  auto = true,
}: {
  orderId: string;
  waUrl: string;
  /** Off once the message was already opened: coming back to follow the
   *  order must not bounce the customer to WhatsApp again. */
  auto?: boolean;
}) {
  const markedOpened = useRef(false);

  function markOpened() {
    if (markedOpened.current) return;
    markedOpened.current = true;
    const url = `/api/orders/${orderId}/opened`;
    // sendBeacon, not fetch — window.location.assign fires in the same tick
    // right after this. A `fetch(..., { keepalive: true })` is documented to
    // survive that, but in practice still loses the race against a fast
    // same-tick navigation; sendBeacon exists specifically to guarantee
    // delivery of a fire-and-forget POST across an unload.
    if (!navigator.sendBeacon?.(url)) {
      fetch(url, { method: "POST", keepalive: true }).catch(() => {
        // Best-effort: this only clears a "sin confirmar" badge on the board.
      });
    }
  }

  useEffect(() => {
    if (!auto) return;
    // A short delay so the ticket actually renders before the tab redirects —
    // an instant jump reads as a broken page, not a confirmed order.
    const timer = window.setTimeout(() => {
      markOpened();
      window.location.assign(waUrl);
    }, 900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fires once per mount
  }, [waUrl, auto]);

  return (
    <div className="space-y-2">
      <Button
        size="lg"
        block
        onClick={() => {
          markOpened();
          window.location.assign(waUrl);
        }}
        className="bg-[#25D366] text-white hover:brightness-95 active:brightness-90"
      >
        <MessageCircle className="size-5" aria-hidden />
        {auto ? "Enviar por WhatsApp" : "Escribile al local por WhatsApp"}
      </Button>
      {auto && (
        <p className="text-center text-xs text-ink-500">
          Te vamos a redirigir automáticamente. Si no pasa nada, tocá el botón.
        </p>
      )}
    </div>
  );
}
