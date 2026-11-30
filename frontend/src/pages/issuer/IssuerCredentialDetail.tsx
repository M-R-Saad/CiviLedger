import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { issuerApi } from "../../services/api";
import { useT } from "../../i18n/I18nProvider";
import { formatDateTime } from "../../lib/format";
import { txUrl } from "../../lib/explorer";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { StatusPill } from "../../components/ui/StatusPill";
import { CopyableValue } from "../../components/ui/CopyableValue";
import { Field, Textarea } from "../../components/ui/Field";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { Skeleton } from "../../components/ui/Skeleton";
import { Modal } from "../../components/ui/Modal";
import { Icon } from "../../components/ui/Icon";
import type { Credential } from "../../types";

interface StatusEvent {
  id: string;
  previous_status: string;
  new_status: string;
  reason?: string;
  actor_user_id?: string;
  onchain_tx_hash?: string;
  created_at: string;
}

interface CredentialDetail extends Credential {
  citizen?: { id: string; full_name: string; wallet_address?: string; did?: string };
  CredentialStatusEvents?: StatusEvent[];
}

export default function IssuerCredentialDetail() {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useT();
  const [credential, setCredential] = useState<CredentialDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionResult, setActionResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [reasonText, setReasonText] = useState("");
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    issuerApi
      .getCredential(id)
      .then((r) => setCredential(r.data))
      .catch((e) => setError(e?.response?.data?.error || t("error.body")))
      .finally(() => setLoading(false));
  }, [id, t]);

  async function handleAction(action: "SUSPEND" | "REACTIVATE" | "REVOKE") {
    if (!id) return;
    const reason = reasonText.trim();
    setActionBusy(true);
    setActionResult(null);
    try {
      const { data } = await issuerApi.changeStatus(id, action, reason);
      setCredential((prev) =>
        prev ? { ...prev, status_cache: data.credential.status_cache } : prev
      );
      setActionResult({
        ok: true,
        text: `${action} · ${data.onchain?.txHash?.slice(0, 16) || ""}...`,
      });
      setConfirmRevoke(false);
      const refreshed = await issuerApi.getCredential(id);
      setCredential(refreshed.data);
    } catch (e: any) {
      setActionResult({
        ok: false,
        text: e?.response?.data?.error || t("issuer.actionFailed"),
      });
    } finally {
      setActionBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (error || !credential) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Alert variant="error">{error || t("error.notFound")}</Alert>
        <Link to="/issuer" className="hover:no-underline">
          <Button variant="secondary" size="sm">
            <Icon name="arrow-left" size={14} />
            {t("issuer.backToDashboard")}
          </Button>
        </Link>
      </div>
    );
  }

  const payload = credential.payload || {};
  const statusEvents = credential.CredentialStatusEvents || [];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title={credential.CredentialType?.display_name || t("common.credential")}
        description={<CopyableValue value={credential.id} kind="hash" />}
        backTo="/issuer"
        backLabel={t("issuer.backToDashboard")}
        actions={<StatusPill status={credential.status_cache} />}
      />

      <Panel title={t("credential.dataTitle")}>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Object.entries(payload).map(([key, value]) => (
            <div
              key={key}
              className="rounded-control border border-line bg-surface-sunken px-3.5 py-2.5"
            >
              <dt className="text-xs font-medium capitalize text-ink-muted">
                {key.replace(/_/g, " ")}
              </dt>
              <dd className="mt-0.5 text-sm font-medium text-ink">
                {String(value)}
              </dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title={t("common.citizen")}>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-ink-muted">
              {t("citizen.nameLabel")}
            </dt>
            <dd className="mt-0.5 text-sm font-medium text-ink">
              {credential.citizen?.full_name || "—"}
            </dd>
          </div>
          <div>
            <dt className="mb-1 text-xs font-medium text-ink-muted">
              {t("citizen.walletLabel")}
            </dt>
            <dd>
              {credential.citizen?.wallet_address ? (
                <CopyableValue
                  value={credential.citizen.wallet_address}
                  kind="address"
                />
              ) : (
                <span className="text-sm text-ink-subtle">—</span>
              )}
            </dd>
          </div>
          {credential.citizen?.did && (
            <div className="sm:col-span-2">
              <dt className="mb-1 text-xs font-medium text-ink-muted">DID</dt>
              <dd>
                <CopyableValue value={credential.citizen.did} kind="token" />
              </dd>
            </div>
          )}
        </dl>
      </Panel>

      <Panel title={t("credential.verificationInfo")}>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="mb-1 text-xs font-medium text-ink-muted">
              {t("verify.evidence.anchorId")}
            </dt>
            <dd>
              {credential.onchain_anchor_id ? (
                <CopyableValue value={credential.onchain_anchor_id} kind="hash" />
              ) : (
                <span className="text-sm text-ink-subtle">—</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="mb-1 text-xs font-medium text-ink-muted">
              {t("credential.payloadHash")}
            </dt>
            <dd>
              <CopyableValue value={credential.payload_hash} kind="hash" />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">
              {t("common.issued")}
            </dt>
            <dd className="mt-0.5 text-sm tabular-nums text-ink">
              {formatDateTime(credential.issued_at, lang)}
            </dd>
          </div>
          {credential.expires_at && (
            <div>
              <dt className="text-xs font-medium text-ink-muted">
                {t("common.expires")}
              </dt>
              <dd className="mt-0.5 text-sm tabular-nums text-ink">
                {formatDateTime(credential.expires_at, lang)}
              </dd>
            </div>
          )}
        </dl>
      </Panel>

      {statusEvents.length > 0 && (
        <Panel title={t("credential.statusHistory")}>
          <ol className="relative space-y-4 before:absolute before:bottom-3 before:left-2.5 before:top-2 before:w-px before:bg-line">
            {statusEvents.map((evt) => (
              <li key={evt.id} className="relative flex items-start justify-between gap-4 pl-7">
                <span
                  className="absolute left-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-accent"
                  aria-hidden="true"
                />
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={evt.previous_status} />
                    <Icon name="arrow-right" size={14} className="text-ink-subtle" />
                    <StatusPill status={evt.new_status} />
                  </div>
                  {evt.reason && (
                    <p className="text-xs text-ink-muted">{evt.reason}</p>
                  )}
                  {evt.onchain_tx_hash && (
                    <CopyableValue
                      value={evt.onchain_tx_hash}
                      kind="tx"
                      href={txUrl(evt.onchain_tx_hash)}
                    />
                  )}
                </div>
                <span className="shrink-0 text-xs tabular-nums text-ink-subtle">
                  {formatDateTime(evt.created_at, lang)}
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      <Panel title={t("action.manage")}>
        <div className="space-y-4">
          {credential.status_cache !== "REVOKED" && (
            <Field label={t("issuer.reasonLabel")}>
              <Textarea
                placeholder={t("issuer.reasonPlaceholder")}
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
              />
            </Field>
          )}

          <div className="flex flex-wrap gap-2.5">
            {credential.status_cache === "ACTIVE" && (
              <>
                <Button
                  variant="warning"
                  onClick={() => handleAction("SUSPEND")}
                  loading={actionBusy}
                >
                  <Icon name="pause-circle" size={16} />
                  {t("issuer.suspend")}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setConfirmRevoke(true)}
                  disabled={actionBusy}
                >
                  <Icon name="shield-off" size={16} />
                  {t("issuer.revoke")}
                </Button>
              </>
            )}
            {credential.status_cache === "SUSPENDED" && (
              <>
                <Button
                  variant="success"
                  onClick={() => handleAction("REACTIVATE")}
                  loading={actionBusy}
                >
                  <Icon name="rotate-ccw" size={16} />
                  {t("issuer.reactivate")}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setConfirmRevoke(true)}
                  disabled={actionBusy}
                >
                  <Icon name="shield-off" size={16} />
                  {t("issuer.revoke")}
                </Button>
              </>
            )}
            {credential.status_cache === "REVOKED" && (
              <Alert variant="error">{t("issuer.permanentlyRevoked")}</Alert>
            )}
          </div>

          {actionResult && (
            <Alert variant={actionResult.ok ? "success" : "error"}>
              {actionResult.text}
            </Alert>
          )}
        </div>
      </Panel>

      <Modal
        open={confirmRevoke}
        onClose={() => !actionBusy && setConfirmRevoke(false)}
        title={t("issuer.revokeConfirmTitle")}
        description={t("issuer.revokeConfirmBody")}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={actionBusy}
              onClick={() => setConfirmRevoke(false)}
            >
              {t("action.cancel")}
            </Button>
            <Button
              variant="danger"
              loading={actionBusy}
              onClick={() => handleAction("REVOKE")}
            >
              {t("issuer.revokeConfirmBtn")}
            </Button>
          </>
        }
      />
    </div>
  );
}
