import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { MenuImportFlow } from "@/components/panel/menu-import-flow";
import { requireStaff } from "@/lib/auth/context";
import { canConfigure } from "@/lib/auth/roles";

import { applyMenuAction, readMenuAction } from "./actions";

export const metadata = { title: "Importar carta" };

export default async function ImportMenuPage() {
  const staff = await requireStaff();
  if (!canConfigure(staff.role)) redirect("/panel/menu");

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-8 sm:py-9">
      <div>
        <Link href="/panel/menu" className="eyebrow inline-flex items-center gap-1 hover:text-ink-900">
          <ArrowLeft className="size-3.5" aria-hidden /> Volver a la carta
        </Link>
        <h1 className="display mt-3 text-4xl text-ink-900 sm:text-5xl">Importar la carta</h1>
        <p className="mt-2 max-w-[65ch] text-sm text-ink-500">
          Subí fotos o el PDF de tu carta y la IA arma las categorías, los productos y los precios. No usa tus fotos
          con IA del mes.
        </p>
      </div>
      <MenuImportFlow
        readAction={readMenuAction}
        applyAction={applyMenuAction}
        doneHref="/panel/menu"
        currency={staff.business.currency}
      />
    </main>
  );
}
