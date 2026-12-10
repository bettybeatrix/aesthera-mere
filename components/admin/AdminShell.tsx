"use client";

import Image from "next/image";
import { createClient } from "@supabase/supabase-js";
import { ChevronRightIcon } from "@/components/Icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode, type SVGProps } from "react";
import AdminHeaderTools from "@/components/admin/AdminHeaderTools";
import { isAdminNavigationActive, moduleHref, ROLE_MODULES, ROLE_ROOTS, type AdminModule, type AdminRole } from "@/lib/admin-role-access";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

const dashboardIcon = <Icon><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></Icon>;
const calendarIcon = <Icon><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></Icon>;
const peopleIcon = <Icon><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /></Icon>;
const contentIcon = <Icon><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 8h10M7 12h10M7 16h6" /></Icon>;
const settingsIcon = <Icon><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21h-4v-.09A1.7 1.7 0 0 0 8.6 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3v-4h.09A1.7 1.7 0 0 0 4.6 8.6a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3h4v.09A1.7 1.7 0 0 0 15.4 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.14.38.35.72.6 1 .3.29.68.43 1.1.4H21v4h-.09A1.7 1.7 0 0 0 19.4 15Z" /></Icon>;

const navigationSections = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/admin", icon: dashboardIcon },
      { label: "Appointments", href: "/admin/appointments", icon: calendarIcon },
      { label: "Calendar", href: "/admin/calendar", icon: calendarIcon },
      { label: "Patients", href: "/admin/patients", icon: peopleIcon },
    ],
  },
  {
    label: "Website", 
    items: [
      { label: "Homepage", href: "/admin/homepage", icon: <Icon><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" /></Icon> },
      { label: "Doctors", href: "/admin/doctors", icon: peopleIcon },
      { label: "Treatments", href: "/admin/treatments", icon: <Icon><circle cx="12" cy="12" r="9" /><path d="M12 7v10M7 12h10" /></Icon> },
      { label: "Promotions", href: "/admin/promotions", icon: <Icon><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7M2 7h20v5H2zM12 7v14" /></Icon> },
      { label: "Results", href: "/admin/results", icon: <Icon><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></Icon> },
      { label: "Testimonials", href: "/admin/testimonials", icon: <Icon><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" /></Icon> },
      { label: "Content", href: "/admin/content", icon: contentIcon },
    ],

  },
  {
    label: "Administration",
    items: [
      { label: "Reports", href: "/admin/reports", icon: <Icon><path d="M4 19V9M10 19V5M16 19v-7M22 19V3" /></Icon> },
      { label: "Users & roles", href: "/admin/users", icon: peopleIcon },
      { label: "Settings", href: "/admin/settings", icon: settingsIcon },
      { label: "Audit logs", href: "/admin/audit-logs", icon: <Icon><path d="M9 12l2 2 4-4" /><path d="M12 22a10 10 0 1 0-9.5-7" /></Icon> },
    ],
  },
];

type WorkspaceRole = AdminRole;

function visibleNavigation(role: WorkspaceRole) {
  return navigationSections.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      const moduleName = item.href === "/admin" ? "overview" : item.href.slice("/admin/".length);
      return ROLE_MODULES[role].includes(moduleName as AdminModule);
    }).map((item) => ({
      ...item,
      href: moduleHref(role, (item.href === "/admin" ? "overview" : item.href.slice("/admin/".length)) as AdminModule),
    })),
  })).filter((section) => section.items.length > 0);
}

function SidebarContent({ onNavigate, onSignOut, role }: { onNavigate?: () => void; onSignOut: () => void; role: WorkspaceRole }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-[#29382b] text-[#f8f4eb]">
      <div className="flex h-[86px] items-center justify-between gap-3 border-b border-white/10 px-5 xl:px-7">
        <Link href={ROLE_ROOTS[role]} onClick={onNavigate} className="inline-flex items-center gap-3 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <Image src="/images/brand/logo_white.png" alt="" width={42} height={42} className="h-10 w-10 object-contain" priority />
          <span>
            <span className="font-seasons block text-[22px] leading-none tracking-[0.01em]">Aesthera Mère</span>
            <span className="mt-1.5 block font-montserrat text-[8px] font-medium uppercase tracking-[0.28em] text-[#cdbd9f]">{role === "superadmin" ? "Super admin studio" : role === "marketing" ? "Marketing studio" : "Admin studio"}</span>
          </span>
        </Link>
        {onNavigate && (
          <button type="button" onClick={onNavigate} aria-label="Close admin navigation" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            <Icon className="h-5 w-5"><path d="M6 6l12 12M18 6 6 18" /></Icon>
          </button>
        )}
      </div>

      <nav aria-label="Admin navigation" className="scrollbar-hidden flex-1 overflow-y-auto px-4 py-6">
        {visibleNavigation(role).map((section, index) => (
          <div key={section.label} className={index === 0 ? "" : "mt-6"}>
            <p className="px-3 font-montserrat text-[9px] font-semibold uppercase tracking-[0.24em] text-white/40">{section.label}</p>
            <div className="mt-2 space-y-0.5">
              {section.items.map((item) => {
                const active = isAdminNavigationActive(item.href, pathname);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`group flex min-h-10 items-center gap-3 rounded-xl px-3 font-montserrat text-[11px] font-medium transition-colors ${active ? "bg-white text-[#29382b]" : "text-white/70 hover:bg-white/8 hover:text-white"}`}
                  >
                    <span className={`h-[17px] w-[17px] shrink-0 ${active ? "text-[#58705a]" : "text-[#cdbd9f]"}`}>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 p-4 pt-0">
        <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d8c7a7] font-seasons text-base font-semibold text-[#29382b]">AM</span>
            <span className="min-w-0">
              <span className="block truncate font-montserrat text-[11px] font-semibold">{role === "superadmin" ? "Super admin" : role === "marketing" ? "Marketing" : "Clinic administrator"}</span>
              <span className="mt-0.5 block font-montserrat text-[9px] text-white/45">{role === "superadmin" ? "All modules" : role === "marketing" ? "Website content" : "Clinic workspace"}</span>
            </span>
          </div>
          <Link href="/" onClick={onNavigate} className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-montserrat text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d8c7a7] transition-colors hover:text-white">
            View website
            <ChevronRightIcon className="h-4 w-4" />
          </Link>
        </div>
        <button type="button" onClick={onSignOut} className="mt-3 w-full rounded-xl border border-white/10 px-4 py-3 text-left font-montserrat text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d8c7a7] transition-colors hover:bg-white/10 hover:text-white">Log out</button>
      </div>
    </div>
  );
}

export default function AdminShell({ children, role = "admin" }: { children: ReactNode; role?: WorkspaceRole }) {
  return <AdminWorkspaceShell role={role}>{children}</AdminWorkspaceShell>;
}

function AdminWorkspaceShell({ children, role }: { children: ReactNode; role: WorkspaceRole }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const bookingWorkspace = role !== "marketing" && [ROLE_ROOTS[role], ...["appointments", "calendar", "patients"].map((name) => `${ROLE_ROOTS[role]}/${name}`)].includes(pathname);

  async function signOut() {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      if (url && key) await createClient(url, key).auth.signOut();
    } finally {
      router.replace("/");
      router.refresh();
    }
  }

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <div className="admin-shell min-h-dvh bg-[#f4f1ea] text-[#28332b]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[252px] xl:block">
        <SidebarContent role={role} onSignOut={() => void signOut()} />
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation">
          <button type="button" className="absolute inset-0 bg-[#172119]/55 backdrop-blur-sm" aria-label="Close admin navigation" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[min(86vw,320px)] shadow-2xl">
            <SidebarContent role={role} onNavigate={() => setMenuOpen(false)} onSignOut={() => void signOut()} />
          </aside>
        </div>
      )}

      <div className="xl:pl-[252px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center border-b border-[#2f4434]/10 bg-[#f4f1ea]/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10 xl:h-[86px]">
          <button type="button" onClick={() => setMenuOpen(true)} className="mr-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#2f4434]/15 bg-white text-[#344b38] xl:hidden" aria-label="Open admin navigation">
            <Icon className="h-5 w-5"><path d="M4 7h16M4 12h16M4 17h16" /></Icon>
          </button>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {role !== "marketing" && <AdminHeaderTools showSearch={false} appointmentsHref={moduleHref(role, "appointments")} />}
            <span className="hidden font-montserrat text-[10px] font-semibold text-[#45584a] sm:block">{role === "superadmin" ? "Super admin" : role === "marketing" ? "Marketing" : "Admin"}</span>
            <span aria-label={`${role} profile`} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#344b38] font-seasons text-sm font-semibold text-white">AM</span>
          </div>
        </header>

        {bookingWorkspace && <p className="mx-5 mt-4 rounded-xl border border-[#80755F]/20 bg-[#F7F2E8] px-4 py-3 font-montserrat text-[10px] leading-5 text-[#4C5534] sm:mx-8 lg:mx-10">The sample schedule is saved in this browser. Website booking requests appear separately in Appointments and Calendar with authorized clinic access.</p>}
        {children}
      </div>
    </div>
  );
}
