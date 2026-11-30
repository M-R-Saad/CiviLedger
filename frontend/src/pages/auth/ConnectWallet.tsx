import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useWallet } from "../../hooks/useWallet";
import { useAuth } from "../../hooks/useAuth";
import { useT } from "../../i18n/I18nProvider";
import { authApi } from "../../services/api";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { Icon } from "../../components/ui/Icon";
import { AuthSplit } from "../../components/layout/AuthSplit";
import { motion } from "framer-motion";

const EXPO = [0.16, 1, 0.3, 1] as const;

export default function ConnectWallet() {
  const { connect, connecting, error: walletError, signMessage } = useWallet();
  const { loginWithWallet } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<"idle" | "connect" | "sign">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleConnect() {
    setBusy(true);
    setError(null);
    setStep("connect");
    try {
      const address = await connect();
      if (!address) {
        setStep("idle");
        return;
      }
      setStep("sign");
      const { data } = await authApi.walletNonce(address);
      const signature = await signMessage(data.message);
      await loginWithWallet(address, signature);
      navigate("/citizen");
    } catch (err) {
      const message =
        (err as { response?: { data?: { error?: string } }; message?: string })
          ?.response?.data?.error ||
        (err as { message?: string })?.message ||
        t("auth.walletFailed");
      setError(message);
      setStep("idle");
    } finally {
      setBusy(false);
    }
  }

  const steps = [
    { id: "connect", title: t("auth.walletStep1"), hint: t("auth.walletStep1Hint"), icon: "plug-zap" },
    { id: "sign", title: t("auth.walletStep2"), hint: t("auth.walletStep2Hint"), icon: "signature" },
  ] as const;
  const stepIndex = step === "sign" ? 1 : step === "connect" ? 0 : -1;

  return (
    <AuthSplit>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EXPO }}
        className="mx-auto max-w-md"
      >
        <span className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 rounded-2xl bg-accent-quiet motion-safe:animate-pulse" aria-hidden="true" />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-paper shadow-card">
            <Icon name="wallet" size={24} />
          </span>
        </span>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink">{t("auth.walletTitle")}</h1>
        <p className="mt-2 max-w-[44ch] text-base text-ink-muted">{t("auth.walletSubtitle")}</p>

        <ol className="mt-8 space-y-2.5">
          {steps.map((s, i) => {
            const active = stepIndex === i;
            const done = stepIndex > i;
            return (
              <li
                key={s.id}
                className={`relative flex items-center gap-3.5 overflow-hidden rounded-container border px-4 py-3.5 transition-colors duration-300 ${
                  active || done ? "border-accent-border bg-accent-quiet" : "border-line bg-surface"
                }`}
              >
                {active && (
                  <motion.span
                    className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-accent-glow to-transparent"
                    animate={{ x: ["-100%", "400%"] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-300 ${
                    done ? "bg-ok-fg text-paper" : active ? "bg-accent text-paper" : "bg-surface-sunken text-ink-muted"
                  }`}
                >
                  <Icon name={done ? "check" : s.icon} size={17} />
                </span>
                <span className="relative min-w-0">
                  <span className="serial text-ink-subtle">{String(i + 1).padStart(2, "0")}</span>
                  <span className="block text-sm font-semibold text-ink">{s.title}</span>
                  <span className="block text-xs text-ink-muted">{s.hint}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <Button
          onClick={handleConnect}
          loading={connecting || busy}
          size="lg"
          className="mt-6 w-full"
        >
          {!(connecting || busy) && <Icon name="key-round" size={17} />}
          {connecting
            ? t("auth.connecting")
            : busy
              ? t("auth.waitingSignature")
              : t("auth.connectMetaMask")}
        </Button>

        {(error || walletError) && (
          <Alert variant="error" className="mt-4 w-full text-left">
            {error || walletError}
          </Alert>
        )}

        <div className="mt-6 border-t border-line pt-4 text-sm text-ink-muted">
          <Link to="/login" className="group inline-flex items-center gap-1.5 font-semibold text-accent hover:no-underline">
            {t("auth.staffLoginLink")}
            <Icon name="arrow-right" size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </motion.div>
    </AuthSplit>
  );
}
