import { useEffect } from "react";
import { useApi } from "../../hooks/useApi";
import { useT } from "../../i18n/I18nProvider";
import { citizenApi } from "../../services/api";
import { formatDateTime } from "../../lib/format";
import { txUrl } from "../../lib/explorer";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { StatusPill } from "../../components/ui/StatusPill";
import { CopyableValue } from "../../components/ui/CopyableValue";
import { Alert } from "../../components/ui/Alert";
import { Skeleton } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/EmptyState";
import { Icon } from "../../components/ui/Icon";
import { StaggerGrid, StaggerItem } from "../../components/ui/Motion";

export default function AuditHistory() {
  const { t, lang } = useT();
  const { run, data: presentations, loading, error } = useApi<any[]>(
    citizenApi.auditHistory
  );

  useEffect(() => {
    run();
  }, [run]);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={t("citizen.historyTitle")}
        description={t("citizen.historySubtitle")}
      />

      {loading && (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {!loading && !error && (!presentations || presentations.length === 0) && (
        <div className="rounded-container border border-line bg-surface shadow-card">
          <EmptyState
            icon={<Icon name="clock" size={28} />}
            title={t("citizen.historyEmptyTitle")}
            description={t("citizen.historyEmptyBody")}
          />
        </div>
      )}

      {!loading && presentations && presentations.length > 0 && (
        <StaggerGrid className="space-y-4">
          {presentations.map((p: any) => {
            const active = new Date(p.expires_at) > new Date();
            return (
              <StaggerItem key={p.id}>
                <Panel>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-ink">
                        {t("verify.credentialCount", {
                          count: p.credential_ids?.length || 0,
                        })}
                      </p>
                      <p className="mt-0.5 text-xs tabular-nums text-ink-muted">
                        {formatDateTime(p.created_at, lang)}
                      </p>
                    </div>
                    <StatusPill status={active ? "ACTIVE" : "EXPIRED"} />
                  </div>

                  <div className="mt-4 grid gap-3 rounded-control border border-line bg-surface-sunken p-3 text-xs sm:grid-cols-2">
                    {p.verifierOrg && (
                      <div>
                        <span className="text-ink-subtle">{t("role.VERIFIER_STAFF")}: </span>
                        <span className="font-medium text-ink">
                          {p.verifierOrg.name}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <span className="shrink-0 text-ink-subtle">Token:</span>
                      <CopyableValue value={p.share_token} kind="token" />
                    </div>
                  </div>

                  {p.VerificationEvents && p.VerificationEvents.length > 0 && (
                    <div className="mt-4 border-t border-line pt-3">
                      <p className="mb-2 text-xs font-medium text-ink-muted">
                        {t("citizen.verificationEvents")}
                      </p>
                      <div className="space-y-2">
                        {p.VerificationEvents.map((v: any) => (
                          <div
                            key={v.id}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <StatusPill status={v.result} />
                              <span className="tabular-nums text-ink-muted">
                                {formatDateTime(v.verified_at, lang)}
                              </span>
                            </div>
                            {v.onchain_receipt_tx && (
                              <CopyableValue
                                value={v.onchain_receipt_tx}
                                kind="tx"
                                href={txUrl(v.onchain_receipt_tx)}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Panel>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      )}
    </div>
  );
}
