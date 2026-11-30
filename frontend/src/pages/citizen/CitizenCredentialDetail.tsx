import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { citizenApi } from "../../services/api";
import { useT } from "../../i18n/I18nProvider";
import { formatDateTime } from "../../lib/format";
import { txUrl } from "../../lib/explorer";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { StatusPill } from "../../components/ui/StatusPill";
import { CopyableValue } from "../../components/ui/CopyableValue";
import { Alert } from "../../components/ui/Alert";
import { Skeleton } from "../../components/ui/Skeleton";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import type { Credential } from "../../types";

interface StatusEvent {
  id: string;
  previous_status: string;
  new_status: string;
  reason?: string;
  onchain_tx_hash?: string;
  created_at: string;
}

interface CredentialDetail extends Credential {
  CredentialStatusEvents?: StatusEvent[];
}

export default function CitizenCredentialDetail() {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useT();
  const [credential, setCredential] = useState<CredentialDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    citizenApi
      .getCredential(id)
      .then((r) => setCredential(r.data))
      .catch((e) => setError(e?.response?.data?.error || t("error.body")))
      .finally(() => setLoading(false));
  }, [id, t]);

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
        <Link to="/citizen" className="hover:no-underline">
          <Button variant="secondary" size="sm">
            <Icon name="arrow-left" size={14} />
            {t("citizen.backToWallet")}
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
        description={`${t("common.issuer")}: ${credential.issuer?.name || credential.issuer_org_id}`}
        backTo="/citizen"
        backLabel={t("citizen.backToWallet")}
        actions={
          <div className="flex items-center gap-2.5">
            <StatusPill status={credential.status_cache} />
            <Link
              to="/citizen/share"
              state={{ preselect: credential.id }}
              className="hover:no-underline"
            >
              <Button size="sm">
                <Icon name="share-2" size={15} />
                {t("citizen.shareAction")}
              </Button>
            </Link>
          </div>
        }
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
    </div>
  );
}
