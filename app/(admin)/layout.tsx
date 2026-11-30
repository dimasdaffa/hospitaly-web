import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarDaysIcon, LogOutIcon, StethoscopeIcon } from "lucide-react";
import { LoadFailure } from "@/components/appointment-states";
import { Button } from "@/components/ui/button";
import { getAdminSession } from "@/lib/admin-session";
import { signOut } from "@/app/login/actions";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getAdminSession();

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link className="admin-lockup" href="/appointments" prefetch={false}>
          <Image src="/hospitaly-logo.png" width={38} height={38} alt="" />
          <span><strong>Hospitaly</strong><small>Administration</small></span>
        </Link>
        <nav aria-label="Admin navigation" className="admin-nav">
          <Link href="/appointments" prefetch={false}>
            <CalendarDaysIcon aria-hidden="true" /> Appointments
          </Link>
          <Link href="/doctors" prefetch={false}>
            <StethoscopeIcon aria-hidden="true" /> Doctors
          </Link>
        </nav>
      </aside>
      <div className="admin-body">
        <header className="admin-topbar">
          <span className="admin-location">RS Permata Sehat</span>
          <div className="admin-account">
            {session && <span className="truncate">{session.admin.name}</span>}
            <form action={signOut}>
              <Button type="submit" variant="outline" aria-label="Sign out">
                <LogOutIcon data-icon="inline-start" />
                <span>Sign out</span>
              </Button>
            </form>
          </div>
        </header>
        <main id="main-content" className="admin-main" tabIndex={-1}>
          {session ? children : <LoadFailure message="The hospital server is unavailable. Refresh to reconnect." />}
        </main>
      </div>
    </div>
  );
}
