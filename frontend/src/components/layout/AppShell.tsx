import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../../context/AuthProvider";
import { useT } from "../../i18n/I18nProvider";
import { LanguageToggle } from "../ui/LanguageToggle";
import { ThemeToggle } from "../ui/ThemeToggle";
import { BrandMark } from "../ui/BrandMark";
import { Icon } from "../ui/Icon";
import { PageTransition } from "../ui/Motion";
import { Rosette } from "../brand/Guilloche";
import { RoleNav } from "./RoleNav";
import { ROLE_HOME } from "./RequireAuth";

function initialsFor(name?: string) {
  if (!name) return "CL";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const { t } = useT();
  const home = user ? ROLE_HOME[user.role] : "/";

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <Rosette
        className="absolute -bottom-28 -left-24 h-72 w-72 text-engrave"
        curves={14}
        lobes={9}
      />

      <div className="relative flex h-16 items-center px-5">
        <Link to={home} className="hover:no-underline" onClick={onNavigate}>
          <BrandMark />
        </Link>
      </div>

      {user && (
        <div className="relative mx-3 mb-2 flex items-center gap-3 rounded-container border border-line bg-surface px-3 py-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-semibold text-paper">
            {initialsFor(user.full_name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">
              {user.full_name || t(`role.${user.role}`)}
            </span>
            <span className="block truncate text-xs text-ink-muted">{t(`role.${user.role}`)}</span>
          </span>
        </div>
      )}

      <div className="relative flex-1 overflow-y-auto">
        {user && <RoleNav role={user.role} onNavigate={onNavigate} />}
      </div>

      <div className="relative space-y-3 border-t border-line p-4">
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageToggle />
        </div>
        <button
          type="button"
          onClick={logout}
          className="group flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-sm text-ink-muted transition-colors duration-150 hover:bg-danger-bg hover:text-danger-fg"
        >
          <Icon
            name="log-out"
            size={16}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
          {t("nav.logOut")}
        </button>
      </div>
    </div>
  );
}

export function AppShell() {
  const { user } = useAuth();
  const { t } = useT();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const home = user ? ROLE_HOME[user.role] : "/";

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-bg text-ink lg:grid lg:grid-cols-[256px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-surface-sunken lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-surface-glass px-4 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setNavOpen((o) => !o)}
          aria-label={t("shell.menu")}
          aria-expanded={navOpen}
          className="-ml-1 inline-flex h-9 w-9 items-center justify-center rounded-control text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
        >
          <Icon name={navOpen ? "x" : "menu"} size={20} />
        </button>
        <Link to={home} className="hover:no-underline">
          <BrandMark />
        </Link>
      </header>

      <AnimatePresence>
        {navOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setNavOpen(false)}
              className="absolute inset-0 bg-[oklch(0.15_0.03_266/0.45)] backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-72 border-r border-line bg-surface-sunken shadow-overlay"
            >
              <SidebarContent onNavigate={() => setNavOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-10 lg:px-12">
        <PageTransition key={location.pathname}>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  );
}
