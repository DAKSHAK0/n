"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { APP_NAME } from "@/lib/constants";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/people", label: "People" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname.startsWith(href);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
      >
        <div className="absolute inset-x-[12%] top-[-12rem] h-[22rem] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.22),transparent_65%)] blur-3xl" />
        <div className="absolute right-[-6rem] top-[14rem] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,rgba(0,229,255,0.16),transparent_68%)] blur-3xl" />
        <div className="absolute bottom-[-10rem] left-[8%] h-[18rem] w-[18rem] rounded-full bg-[radial-gradient(circle,rgba(255,77,141,0.12),transparent_68%)] blur-3xl" />
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel relative mb-8 overflow-hidden rounded-[28px] px-6 py-5 sm:px-7 sm:py-6"
          data-cursor="card"
        >
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(124,92,255,0.08),transparent_38%,rgba(0,229,255,0.05)_100%)]" />
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <Link href="/" className="flex flex-col" data-cursor="interactive">
              <span className="font-mono text-[11px] uppercase tracking-[0.32em] text-secondary-accent/80">
                Relationship Intelligence System
              </span>
              <span className="font-display mt-2 text-2xl font-semibold text-foreground sm:text-[2rem]">
                {APP_NAME}
              </span>
              <span className="mt-2 max-w-xl text-sm text-muted">
                Prioritize the right relationships, preserve context, and move the
                next conversation forward with clarity.
              </span>
            </Link>

            <div className="flex flex-col gap-4 lg:items-end">
              <nav className="glass-panel-soft inline-flex rounded-full p-1.5">
                {navItems.map((item) => {
                  const active = isActive(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      data-cursor="interactive"
                      className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${
                        active
                          ? "button-primary text-foreground"
                          : "text-muted hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-muted">
                <span className="glow-pulse inline-flex h-2.5 w-2.5 rounded-full bg-secondary-accent" />
                Live relationship signals
              </div>
            </div>
          </div>
        </motion.header>

        <motion.main
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8 sm:space-y-10"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
