import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import { useT } from "../../i18n/I18nProvider";
import { Button } from "../../components/ui/Button";
import { Field, Input } from "../../components/ui/Field";
import { Alert } from "../../components/ui/Alert";
import { Icon } from "../../components/ui/Icon";
import { AuthSplit } from "../../components/layout/AuthSplit";
import type { Role } from "../../context/AuthProvider";

const EXPO = [0.16, 1, 0.3, 1] as const;

const DEMO_ACCOUNTS: { label: string; role: Role; icon: string; email: string }[] = [
  { label: "Education Officer", role: "ISSUER_ADMIN", icon: "graduation-cap", email: "nusrat@edu.gov.test" },
  { label: "NID Officer", role: "ISSUER_ADMIN", icon: "id-card", email: "rahim@identity.gov.test" },
  { label: "BRTA Officer", role: "ISSUER_ADMIN", icon: "car", email: "kamal@brta.gov.test" },
  { label: "Ahnaf Tahmid", role: "CITIZEN", icon: "user-round", email: "ahnaf@citizen.test" },
  { label: "Sumaya Zaman", role: "CITIZEN", icon: "user-round", email: "sumaya@citizen.test" },
  { label: "HR Manager", role: "VERIFIER_STAFF", icon: "scan-search", email: "abrar@employer.test" },
  { label: "System Admin", role: "OVERSIGHT", icon: "shield-check", email: "admin@civiledger.test" },
  { label: "Oversight Auditor", role: "OVERSIGHT", icon: "eye", email: "auditor@civiledger.test" },
];

const ROLE_ORDER: Role[] = ["ISSUER_ADMIN", "CITIZEN", "VERIFIER_STAFF", "OVERSIGHT"];

export default function Login() {
  const { loginWithPassword } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await loginWithPassword(email, password);
      const roleHome: Record<string, string> = {
        ISSUER_ADMIN: "/issuer",
        VERIFIER_STAFF: "/verifier",
        OVERSIGHT: "/oversight",
        CITIZEN: "/citizen",
      };
      navigate(roleHome[user.role] || "/");
    } catch (err: any) {
      setError(err?.response?.data?.error || t("auth.loginFailed"));
      setShake((n) => n + 1);
    } finally {
      setLoading(false);
    }
  }

  function fillDemoAccount(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("password123");
    setError(null);
  }

  return (
    <AuthSplit>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EXPO }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{t("auth.loginTitle")}</h1>
        <p className="mt-2 text-base text-ink-muted">{t("auth.loginSubtitle")}</p>

        <motion.form
          key={shake}
          onSubmit={handleSubmit}
          animate={shake ? { x: [0, -8, 7, -5, 3, 0] } : undefined}
          transition={{ duration: 0.4 }}
          className="mt-8 flex flex-col gap-4"
        >
          <Field label={t("auth.emailLabel")} required>
            <Input
              placeholder="you@organization.gov"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>

          <Field label={t("auth.passwordLabel")} required>
            <Input
              placeholder="••••••••"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>

          {error && <Alert variant="error">{error}</Alert>}

          <Button type="submit" size="lg" loading={loading} className="mt-1 w-full">
            {!loading && <Icon name="log-in" size={17} />}
            {loading ? t("auth.signingIn") : t("nav.logIn")}
          </Button>
        </motion.form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-container border border-line bg-surface px-4 py-3 text-sm text-ink-muted">
          <span>{t("auth.citizenPrompt")}</span>
          <Link
            to="/connect-wallet"
            className="group inline-flex items-center gap-1.5 font-semibold text-accent hover:no-underline"
          >
            <Icon name="wallet" size={15} />
            {t("landing.cta.secondary")}
            <Icon
              name="arrow-right"
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.12, ease: EXPO }}
        className="mt-10"
        aria-labelledby="demo-heading"
      >
        <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2.5">
          <h2 id="demo-heading" className="text-sm font-semibold text-ink">
            {t("auth.demoTitle")}
          </h2>
          <p className="text-xs text-ink-subtle">{t("auth.demoSubtitle")}</p>
        </div>

        <div className="mt-4 space-y-4">
          {ROLE_ORDER.map((role) => (
            <div key={role}>
              <p className="mb-1.5 text-xs font-medium text-ink-muted">{t(`role.${role}`)}</p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {DEMO_ACCOUNTS.filter((a) => a.role === role).map((acc) => {
                  const selected = email === acc.email;
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => fillDemoAccount(acc.email)}
                      aria-pressed={selected}
                      className={`group relative flex w-full items-center gap-3 rounded-control border px-3 py-2.5 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.99] ${
                        selected
                          ? "border-accent bg-accent-quiet"
                          : "border-line bg-surface hover:border-line-strong"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 ${
                          selected ? "bg-accent text-paper" : "bg-surface-sunken text-ink-muted group-hover:text-accent"
                        }`}
                      >
                        <Icon name={acc.icon} size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm font-medium ${selected ? "text-accent" : "text-ink"}`}>
                          {acc.label}
                        </span>
                        <span className="block truncate font-mono text-[11px] text-ink-subtle">{acc.email}</span>
                      </span>
                      {selected && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.3, ease: EXPO }}
                          className="text-accent"
                        >
                          <Icon name="check" size={16} />
                        </motion.span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </AuthSplit>
  );
}
