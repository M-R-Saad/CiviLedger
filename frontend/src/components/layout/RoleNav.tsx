import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { useT } from "../../i18n/I18nProvider";
import type { Role } from "../../context/AuthProvider";
import { Icon } from "../ui/Icon";

interface NavItem {
  to: string;
  labelKey: string;
  icon: string;
  end?: boolean;
}

const NAV: Record<Role, NavItem[]> = {
  CITIZEN: [
    { to: "/citizen", labelKey: "nav.myWallet", icon: "wallet", end: true },
    { to: "/citizen/share", labelKey: "nav.shareCredential", icon: "share-2" },
    { to: "/citizen/audit", labelKey: "nav.sharingHistory", icon: "clock" },
  ],
  ISSUER_ADMIN: [
    { to: "/issuer", labelKey: "nav.issuedCredentials", icon: "file-check-2", end: true },
    { to: "/issuer/new", labelKey: "nav.issueNew", icon: "file-plus" },
  ],
  VERIFIER_STAFF: [
    { to: "/verifier", labelKey: "nav.verify", icon: "scan-line", end: true },
    { to: "/verifier/history", labelKey: "nav.verificationHistory", icon: "history" },
  ],
  OVERSIGHT: [
    { to: "/oversight", labelKey: "nav.organizations", icon: "building-2", end: true },
    { to: "/oversight/audit", labelKey: "nav.auditLog", icon: "scroll-text" },
  ],
};

export function RoleNav({
  role,
  onNavigate,
}: {
  role: Role;
  onNavigate?: () => void;
}) {
  const { t } = useT();
  const items = NAV[role] ?? [];

  return (
    <nav className="px-3 py-2" aria-label={t("shell.primaryNav")}>
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-control px-3 py-2.5 text-sm transition-colors duration-150 hover:no-underline ${
                  isActive ? "font-semibold text-ink" : "text-ink-muted hover:text-ink"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <motion.span
                      layoutId="role-nav-active"
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-control border border-line bg-surface shadow-card"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className="absolute inset-0 rounded-control bg-surface opacity-0 transition-opacity duration-150 group-hover:opacity-60"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    name={item.icon}
                    size={18}
                    className={`relative z-10 shrink-0 transition-colors duration-150 ${
                      isActive ? "text-accent" : ""
                    }`}
                  />
                  <span className="relative z-10 truncate">{t(item.labelKey)}</span>
                  {isActive && (
                    <motion.span
                      layoutId="role-nav-dot"
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="relative z-10 ml-auto h-1.5 w-1.5 rotate-45 bg-accent"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
