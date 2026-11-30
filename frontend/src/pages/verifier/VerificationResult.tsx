import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { verifierApi } from "../../services/api";
import { useAuth } from "../../context/AuthProvider";
import { useT } from "../../i18n/I18nProvider";
import { formatDateTime } from "../../lib/format";
import { addressUrl, txUrl } from "../../lib/explorer";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { Skeleton } from "../../components/ui/Skeleton";
import { CopyableValue } from "../../components/ui/CopyableValue";
import { Icon } from "../../components/ui/Icon";
import { StaggerGrid, StaggerItem } from "../../components/ui/Motion";
import { Rosette, WaveBand } from "../../components/brand/Guilloche";

type CheckKey = "hash" | "issuer" | "status" | "expiry";

interface Evidence {
  labelKey: string;
  value: string;
  kind: "hash" | "address" | "token" | "tx";
}

interface Check {
  key: CheckKey;
  pass: boolean;
  code: string;
  vars?: Record<string, string>;
  evidence?: Evidence[];
}

interface CredentialResult {
  credentialId: string;
  credentialType: string | null;
  issuerName: string | null;
  verdict: string;
  checks: Check[];
  anchor?: { anchorId: string; issuer: string; issuedAt: string };
}

interface CheckResponse {
  overall: string;
  results: CredentialResult[];
  recorded: boolean;
  receiptTx?: string | null;
  presentation: {
    shareToken: string;
    credentialCount: number;
    createdAt: string;
    expiresAt: string;
  };
}

const INDETERMINATE = new Set(["STATUS_UNKNOWN", "CHAIN_UNREACHABLE"]);

type Tone = "ok" | "warn" | "danger";

function verdictTone(verdict: string): Tone {
  if (verdict === "VALID") return "ok";
  if (verdict === "SUSPENDED" || verdict === "EXPIRED" || INDETERMINATE.has(verdict)) {
    return "warn";
  }
  return "danger";
}

const BANNER_TONE: Record<Tone, string> = {
  ok: "border-ok-border bg-ok-bg text-ok-fg",
  warn: "border-warn-border bg-warn-bg text-warn-fg",
  danger: "border-danger-border bg-danger-bg text-danger-fg",
};

const BANNER_ICON: Record<Tone, string> = {
  ok: "check-circle-2",
  warn: "alert-triangle",
  danger: "x-circle",
};

export default function VerificationResult() {
  const { token } = useParams();
  const { t, lang } = useT();
  const { user } = useAuth();

  const [data, setData] = useState<CheckResponse | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [errorKey, setErrorKey] = useState("verify.error.generic");
  const [recording, setRecording] = useState(false);
  const [recordError, setRecordError] = useState(false);

  const role = user?.role ?? null;

  const runCheck = useCallback(async () => {
    if (!token) return;
    setPhase("loading");
    setRecordError(false);
    try {
      const res = await verifierApi.check(token);
      setData(res.data);
      setPhase("ready");
    } catch (err: unknown) {
      const status =
        typeof err === "object" && err && "response" in err
          ? (err as { response?: { status?: number } }).response?.status
          : undefined;
      const hasResponse =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        Boolean((err as { response?: unknown }).response);
      setErrorKey(
        status === 404
          ? "verify.error.notFound"
          : status === 410
            ? "verify.error.expired"
            : !hasResponse
              ? "verify.error.network"
              : "verify.error.generic"
      );
      setPhase("error");
    }
  }, [token]);

  useEffect(() => {
    runCheck();
  }, [runCheck]);

  async function recordOfficial() {
    if (!token) return;
    setRecording(true);
    setRecordError(false);
    try {
      const res = await verifierApi.verify(token);
      setData((prev) =>
        prev
          ? {
              ...prev,
              overall: res.data.overall,
              results: res.data.results,
              recorded: res.data.recorded,
              receiptTx: res.data.receiptTx,
            }
          : prev
      );
    } catch {
      setRecordError(true);
    } finally {
      setRecording(false);
    }
  }

  const canRecord =
    role === "VERIFIER_STAFF" &&
    data &&
    !data.recorded &&
    !INDETERMINATE.has(data.overall);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
      <PageHeader
        title={t("verify.title")}
        description={t("verify.subtitle")}
        backTo={role === "VERIFIER_STAFF" ? "/verifier" : undefined}
        backLabel={role === "VERIFIER_STAFF" ? t("verifier.backToScanner") : undefined}
        actions={
          phase === "ready" ? (
            <Button variant="secondary" size="sm" onClick={runCheck}>
              <Icon name="refresh-cw" size={14} />
              {t("verify.recheck")}
            </Button>
          ) : undefined
        }
      />

      {phase === "loading" && (
        <div className="space-y-4" aria-live="polite" aria-busy="true">
          <p className="text-sm text-ink-muted">{t("verify.loading")}</p>
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      )}

      {phase === "error" && (
        <Alert variant="error" title={t("verify.title")}>
          <p>{t(errorKey)}</p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={runCheck}>
              {t("verify.recheck")}
            </Button>
          </div>
        </Alert>
      )}

      {phase === "ready" && data && (
        <div className="space-y-6">
          <VerdictBanner verdict={data.overall} />

          <p className="text-sm tabular-nums text-ink-muted">
            {t("verify.credentialCount", {
              count: data.presentation.credentialCount,
            })}
            {" · "}
            {t("verify.sharedAt", {
              datetime: formatDateTime(data.presentation.createdAt, lang),
            })}
          </p>

          <StaggerGrid className="space-y-5">
            {data.results.map((result) => (
              <StaggerItem key={result.credentialId}>
                <Panel title={result.credentialType || t("common.credential")}>
                  <dl className="mb-4 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2 text-sm">
                    <dt className="text-ink-muted">{t("common.issuer")}</dt>
                    <dd className="font-medium text-ink">
                      {result.issuerName || t("common.na")}
                    </dd>
                    {result.anchor && (
                      <>
                        <dt className="text-ink-muted">
                          {t("verify.evidence.anchorId")}
                        </dt>
                        <dd>
                          <CopyableValue
                            value={result.anchor.anchorId}
                            kind="hash"
                          />
                        </dd>
                      </>
                    )}
                  </dl>

                  {result.checks.length > 0 ? (
                    <ul className="divide-y divide-line border-y border-line">
                      {result.checks.map((check, i) => (
                        <CheckLine key={check.key} check={check} index={i} />
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-ink-muted">
                      {t(`verify.verdictHint.${result.verdict}`)}
                    </p>
                  )}
                </Panel>
              </StaggerItem>
            ))}
          </StaggerGrid>

          {canRecord && (
            <div>
              <Button onClick={recordOfficial} loading={recording}>
                <Icon name="file-check-2" size={16} />
                {recording
                  ? t("verify.recording")
                  : t("verify.recordOfficial")}
              </Button>
            </div>
          )}

          {recordError && (
            <Alert variant="error">
              <p>{t("verify.error.generic")}</p>
            </Alert>
          )}

          {data.recorded && (
            <Alert variant="success" title={t("verify.recordedTitle")}>
              <p>{t("verify.recordedBody")}</p>
              {data.receiptTx && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs opacity-85">
                    {t("verify.receiptTx")}:
                  </span>
                  <CopyableValue
                    value={data.receiptTx}
                    kind="tx"
                    href={txUrl(data.receiptTx)}
                  />
                </div>
              )}
            </Alert>
          )}
        </div>
      )}
    </div>
  );
}

const SEAL_INK: Record<Tone, string> = {
  ok: "text-ok-fg",
  warn: "text-warn-fg",
  danger: "text-danger-fg",
};

const SEAL_FILL: Record<Tone, string> = {
  ok: "bg-ok-fg",
  warn: "bg-warn-fg",
  danger: "bg-danger-fg",
};

function VerdictBanner({ verdict }: { verdict: string }) {
  const { t } = useT();
  const tone = verdictTone(verdict);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`relative flex flex-col items-start gap-5 overflow-hidden rounded-[18px] border p-5 shadow-card sm:flex-row sm:items-center sm:p-6 ${BANNER_TONE[tone]}`}
      role="status"
    >
      <WaveBand className={`absolute inset-0 h-full w-full opacity-[0.12] ${SEAL_INK[tone]}`} lines={16} waves={3} />

      {/* The seal: engraved ring that stamps down, icon at its centre */}
      <motion.div
        initial={{ scale: 1.8, rotate: -25, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex h-20 w-20 shrink-0 items-center justify-center"
      >
        <Rosette
          className={`absolute inset-0 h-full w-full ${SEAL_INK[tone]} motion-safe:animate-spin-slow`}
          curves={7}
          lobes={12}
          inner={74}
          amp={14}
          strokeWidth={0.9}
        />
        <span className={`relative flex h-11 w-11 items-center justify-center rounded-full text-paper shadow-card ${SEAL_FILL[tone]}`}>
          <Icon name={BANNER_ICON[tone]} size={24} />
        </span>
      </motion.div>

      <div className="relative">
        <p className="text-xl font-semibold tracking-tight">{t(`verify.verdict.${verdict}`)}</p>
        <p className="mt-1 max-w-[56ch] text-sm opacity-90">
          {t(`verify.verdictHint.${verdict}`)}
        </p>
        {verdict === "VALID" && (
          <p className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-ok-border bg-surface px-2.5 py-1 text-xs font-medium">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-ok-fg opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-ok-fg" />
            </span>
            {t("verify.checkedNow")}
          </p>
        )}
      </div>
    </motion.div>
  );
}

function CheckLine({ check, index = 0 }: { check: Check; index?: number }) {
  const { t } = useT();
  const chip = check.pass ? "bg-ok-bg text-ok-fg border-ok-border" : "bg-danger-bg text-danger-fg border-danger-border";

  return (
    <motion.li
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.35 + index * 0.12, ease: [0.16, 1, 0.3, 1] }}
      className="flex gap-3 py-3.5"
    >
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.35, delay: 0.45 + index * 0.12, ease: [0.16, 1, 0.3, 1] }}
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${chip}`}
      >
        <Icon name={check.pass ? "check" : "x"} size={14} />
      </motion.span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">
          {t(`verify.check.${check.key}`)}
        </p>
        <p className="text-sm text-ink-muted">
          {t(`verify.checkDetail.${check.code}`, check.vars)}
        </p>
        {check.evidence && check.evidence.length > 0 && (
          <dl className="mt-2 space-y-1.5">
            {check.evidence.map((evidence) => (
              <div
                key={evidence.labelKey}
                className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
              >
                <dt className="text-ink-subtle">{t(evidence.labelKey)}</dt>
                <dd>
                  <CopyableValue
                    value={evidence.value}
                    kind={evidence.kind}
                    href={
                      evidence.kind === "address"
                        ? addressUrl(evidence.value)
                        : undefined
                    }
                  />
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </motion.li>
  );
}
