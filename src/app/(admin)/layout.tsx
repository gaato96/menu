import { AdminShell } from "@/components/admin/admin-shell";
import { requireSuperadmin } from "@/lib/auth/context";

import { signOut } from "../(auth)/login/actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireSuperadmin();
  return (
    <AdminShell name={admin.fullName ?? "Gastón"} signOut={signOut}>
      {children}
    </AdminShell>
  );
}
