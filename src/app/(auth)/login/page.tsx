import Image from "next/image";

import { TicketEdge } from "@/components/ui/ticket-edge";

import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar" };

const DEMO_TICKETS = [
  { code: "#0148", line: "2× Doble cheddar", total: "$24.400", rotate: "-rotate-6", offset: "translate-x-6" },
  { code: "#0149", line: "1× Pizza muzza grande", total: "$14.800", rotate: "rotate-3", offset: "-translate-x-4" },
  { code: "#0150", line: "3× Empanadas de carne", total: "$9.600", rotate: "-rotate-2", offset: "translate-x-2" },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="grid min-h-dvh flex-1 lg:grid-cols-[5fr_7fr]">
      <section className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-10 flex items-center gap-3">
            <Image src="/VivoMenu.png" alt="" width={44} height={44} priority />
            <span className="display text-3xl text-ink-900">VivoMenu</span>
          </div>
          <h1 className="display text-5xl text-ink-900">Entrá a tu local</h1>
          <p className="mt-2 text-sm text-ink-500">Con el email y la contraseña que te pasamos.</p>
          <div className="mt-8">
            <LoginForm next={next} />
          </div>
          <p className="mt-6 text-sm text-ink-500">
            ¿No podés entrar?{" "}
            <a
              href="https://wa.me/543815976357?text=Hola%2C%20no%20puedo%20entrar%20al%20panel%20de%20VivoMenu."
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink-900 underline underline-offset-2"
            >
              Escribinos por WhatsApp
            </a>
          </p>
        </div>
      </section>

      {/* The brand moment: comandas under the heat lamp. Decorative only. */}
      <section
        aria-hidden
        className="plancha grain ember-glow relative hidden items-center justify-center overflow-hidden lg:flex"
      >
        <div className="relative w-80 [--notch:#100e0c]">
          {DEMO_TICKETS.map((t, i) => (
            <div key={t.code} className={`${t.rotate} ${t.offset} ${i > 0 ? "-mt-10" : ""} relative`}>
              <div className="papel ticket rounded-t-[14px] pt-5 pb-5 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="display text-4xl text-ink-900">{t.code}</span>
                  <span className="num rounded-md border border-ink-200 px-2 py-0.5 text-sm text-ink-700">0{i + 3}:1{i}</span>
                </div>
                <div className="perf my-3" />
                <p className="text-[15px] text-ink-900">{t.line}</p>
                <div className="perf my-3" />
                <p className="num text-right text-2xl font-semibold text-ink-900">{t.total}</p>
              </div>
              <TicketEdge />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
