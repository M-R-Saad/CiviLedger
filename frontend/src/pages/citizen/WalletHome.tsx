import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import { useT } from "../../i18n/I18nProvider";
import { citizenApi } from "../../services/api";
import { CredentialCard } from "../../components/credentials/CredentialCard";
import { StatsCard } from "../../components/ui/StatsCard";
import { PageHeader } from "../../components/ui/PageHeader";
import { Button } from "../../components/ui/Button";
import { Skeleton } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/EmptyState";
import { Icon } from "../../components/ui/Icon";
import { FilterTabs } from "../../components/ui/FilterTabs";
import { StaggerGrid, StaggerItem } from "../../components/ui/Motion";
import type { Credential } from "../../types";

interface CitizenStats {
  totalCredentials: number;
  activeCredentials: number;
  expiredCredentials: number;
  totalShared: number;
}

const FILTERS = ["ALL", "ACTIVE", "SUSPENDED", "REVOKED"] as const;

export default function WalletHome() {
  const { t } = useT();
  const { run, data: credentials, loading } = useApi<Credential[]>(
    citizenApi.listMyCredentials
  );
  const [stats, setStats] = useState<CitizenStats | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");

  useEffect(() => {
    run();
    citizenApi
      .stats()
      .then((r) => setStats(r.data))
      .catch(() => {});
  }, [run]);

  const counts = useMemo(() => {
    const list = credentials ?? [];
    return {
      ALL: list.length,
      ACTIVE: list.filter((c) => c.status_cache === "ACTIVE").length,
      SUSPENDED: list.filter((c) => c.status_cache === "SUSPENDED").length,
      REVOKED: list.filter((c) => c.status_cache === "REVOKED").length,
    };
  }, [credentials]);

  const filtered = useMemo(() => {
    if (!credentials) return [];
    if (filter === "ALL") return credentials;
    return credentials.filter((c) => c.status_cache === filter);
  }, [credentials, filter]);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={t("citizen.walletTitle")}
        description={t("citizen.walletSubtitle")}
        actions={
          <Link to="/citizen/share" className="hover:no-underline">
            <Button>
              <Icon name="share-2" size={16} />
              {t("nav.shareCredential")}
            </Button>
          </Link>
        }
      />

      {stats && (
        <StaggerGrid className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StaggerItem>
            <StatsCard
              label={t("stats.totalHeld")}
              value={stats.totalCredentials}
              color="accent"
              icon="wallet"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("status.ACTIVE")}
              value={stats.activeCredentials}
              color="ok"
              icon="shield-check"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("status.EXPIRED")}
              value={stats.expiredCredentials}
              color="warn"
              icon="clock"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("stats.timesShared")}
              value={stats.totalShared}
              color="default"
              icon="share-2"
            />
          </StaggerItem>
        </StaggerGrid>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          options={FILTERS.map((key) => ({
            key,
            label: key === "ALL" ? t("filter.all") : t(`status.${key}`),
          }))}
          value={filter}
          onChange={setFilter}
          counts={counts}
        />
      </div>

      {loading && (
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(290px,1fr))]">
          <Skeleton className="h-64 w-full rounded-[18px]" />
          <Skeleton className="h-64 w-full rounded-[18px]" />
          <Skeleton className="h-64 w-full rounded-[18px]" />
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <StaggerGrid key={filter} className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(290px,1fr))]">
          {filtered.map((c) => (
            <StaggerItem key={c.id} className="h-full">
              <CredentialCard credential={c}>
                <Link
                  to="/citizen/share"
                  state={{ preselect: c.id }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-quiet px-3 py-1 text-xs font-semibold text-accent transition-colors duration-150 hover:bg-accent hover:text-paper hover:no-underline"
                >
                  <Icon name="share-2" size={12} />
                  {t("citizen.shareAction")}
                </Link>
              </CredentialCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}

      {!loading && filtered.length === 0 && (
        <div className="rounded-container border border-dashed border-line-strong bg-surface">
          <EmptyState
            icon={<Icon name="wallet" size={28} />}
            title={t("citizen.emptyTitle")}
            description={t("citizen.emptyBody")}
          />
        </div>
      )}
    </div>
  );
}
