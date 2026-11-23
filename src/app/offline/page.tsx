import { WifiOff } from "lucide-react";

export const metadata = { title: "Sin conexión" };

export default function OfflinePage() {
  return (
    <main className="plancha grain relative flex min-h-dvh flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <WifiOff className="size-12 text-ember" aria-hidden />
      <h1 className="display text-5xl text-ink-900">Se cortó internet</h1>
      <p className="max-w-sm text-base text-ink-700">
        Los pedidos siguen entrando a tu WhatsApp. El tablero vuelve solo cuando vuelva la conexión.
      </p>
      <p className="max-w-sm text-sm text-ink-500">
        Preferimos avisarte antes que mostrarte una comanda vieja. Revisá el WiFi del local.
      </p>
    </main>
  );
}
