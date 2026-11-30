import type { Metadata } from "next";
import Image from "next/image";
import { CalendarDaysIcon, LockKeyholeIcon } from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { expired } = await searchParams;

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="hero login-screen" data-enter>
        <div className="wrap login-layout">
          <div className="login-brand">
            <div className="login-lockup">
              <Image src="/hospitaly-logo.png" width={42} height={42} alt="" priority />
              <span>Hospitaly</span>
            </div>
            <div className="login-brand-copy">
              <div className="login-calendar" aria-hidden="true"><CalendarDaysIcon /></div>
              <p>Appointment<br />administration</p>
              <span>RS Permata Sehat</span>
            </div>
          </div>
          <div className="login-main">
            <div className="login-content">
              <div className="flex flex-col gap-2.5">
                <h1>Admin sign in</h1>
                <p className="text-muted-foreground">Sign in to review bookings and cancellation requests.</p>
              </div>
              <LoginForm initialMessage={expired === "1" ? "Your admin session has ended. Sign in again to continue." : ""} />
              <p className="login-access"><LockKeyholeIcon aria-hidden="true" /> For authorized hospital staff</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
