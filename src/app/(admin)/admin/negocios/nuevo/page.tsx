import Link from "next/link";

import { CreateBusinessForm } from "@/components/admin/create-business-form";
import { requireSuperadmin } from "@/lib/auth/context";

import { createBusiness } from "./actions";

export const metadata = { title: "Nuevo negocio" };

export default async function NewBusinessPage() {
  await requireSuperadmin();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-8 sm:py-9">
      <div>
        <Link href="/admin" className="eyebrow hover:text-ink-900">
          ← Negocios
        </Link>
        <h1 className="display text-4xl text-ink-900 sm:text-5xl">
          Nuevo negocio
        </h1>
      </div>
      <CreateBusinessForm action={createBusiness} />
    </main>
  );
}
