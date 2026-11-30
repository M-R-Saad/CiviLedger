import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { governanceApi } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { useT } from "../../i18n/I18nProvider";
import { addressUrl } from "../../lib/explorer";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { StatsCard } from "../../components/ui/StatsCard";
import { Field, Input, Select } from "../../components/ui/Field";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { StatusPill } from "../../components/ui/StatusPill";
import { CopyableValue } from "../../components/ui/CopyableValue";
import { EmptyState } from "../../components/ui/EmptyState";
import { Icon } from "../../components/ui/Icon";
import { StaggerGrid, StaggerItem } from "../../components/ui/Motion";
import type { Organization } from "../../types";

interface GovernanceStats {
  totalOrgs: number;
  activeOrgs: number;
  pendingOrgs: number;
  totalGovernanceEvents: number;
  totalStatusEvents: number;
}

export default function GovernanceDashboard() {
  const { t } = useT();
  const [name, setName] = useState("");
  const [onchainAddress, setOnchainAddress] = useState("");
  const [orgType, setOrgType] = useState<"ISSUER" | "VERIFIER" | "BOTH">("ISSUER");
  const [busy, setBusy] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [stats, setStats] = useState<GovernanceStats | null>(null);

  const { run: fetchPending, data: pendingOrgs } = useApi<Organization[]>(
    governanceApi.listPendingMembers
  );
  const {
    run: fetchOrgs,
    data: allOrgs,
    loading: loadingOrgs,
  } = useApi<Organization[]>(governanceApi.listOrganizations);

  useEffect(() => {
    fetchPending();
    fetchOrgs();
    governanceApi
      .stats()
      .then((r) => setStats(r.data))
      .catch(() => {});
  }, [fetchPending, fetchOrgs]);

  function refreshAll() {
    fetchPending();
    fetchOrgs();
    governanceApi
      .stats()
      .then((r) => setStats(r.data))
      .catch(() => {});
  }

  async function handlePropose(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await governanceApi.proposeMember({
        name,
        onchain_address: onchainAddress,
        type: orgType,
        credential_types_authorized: [],
      });
      setNotice({
        ok: true,
        text: t("oversight.proposedSuccess", { name }),
      });
      setName("");
      setOnchainAddress("");
      refreshAll();
    } catch (err: any) {
      setNotice({
        ok: false,
        text: err?.response?.data?.error || t("oversight.proposeFailed"),
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleApprove(orgId: string) {
    setApprovingId(orgId);
    setNotice(null);
    try {
      await governanceApi.approveMember(orgId);
      setNotice({ ok: true, text: t("oversight.approvedSuccess") });
      refreshAll();
    } catch (err: any) {
      setNotice({
        ok: false,
        text: err?.response?.data?.error || t("oversight.approveFailed"),
      });
    } finally {
      setApprovingId(null);
    }
  }

  const orgColumns: Column<Organization>[] = [
    {
      key: "name",
      header: t("oversight.colName"),
      render: (org) => <span className="font-medium text-ink">{org.name}</span>,
    },
    {
      key: "type",
      header: t("oversight.colType"),
      render: (org) => (
        <span className="rounded-[4px] border border-line bg-surface-sunken px-2 py-0.5 text-xs font-medium text-ink-muted">
          {org.type}
        </span>
      ),
    },
    {
      key: "status",
      header: t("common.status"),
      render: (org) => <StatusPill status={org.status} />,
    },
    {
      key: "onchain_address",
      header: t("oversight.colAddress"),
      render: (org) =>
        org.onchain_address ? (
          <CopyableValue
            value={org.onchain_address}
            kind="address"
            href={addressUrl(org.onchain_address)}
          />
        ) : (
          <span className="text-ink-subtle">—</span>
        ),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title={t("oversight.title")}
        description={t("oversight.subtitle")}
        actions={
          <Link to="/oversight/audit" className="hover:no-underline">
            <Button variant="secondary" size="sm">
              <Icon name="scroll-text" size={15} />
              {t("nav.auditLog")}
            </Button>
          </Link>
        }
      />

      {stats && (
        <StaggerGrid className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StaggerItem>
            <StatsCard
              label={t("stats.totalOrgs")}
              value={stats.totalOrgs}
              color="accent"
              icon="building-2"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("status.ACTIVE")}
              value={stats.activeOrgs}
              color="ok"
              icon="shield-check"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("status.PENDING")}
              value={stats.pendingOrgs}
              color="warn"
              icon="clock"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("stats.govEvents")}
              value={stats.totalGovernanceEvents}
              color="default"
              icon="scroll-text"
            />
          </StaggerItem>
        </StaggerGrid>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t("oversight.proposeTitle")}>
          <form onSubmit={handlePropose} className="space-y-4">
            <Field label={t("oversight.orgNameLabel")} required>
              <Input
                placeholder={t("oversight.orgNamePlaceholder")}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Field>
            <Field label={t("oversight.addressLabel")} required>
              <Input
                placeholder="0x..."
                value={onchainAddress}
                onChange={(e) => setOnchainAddress(e.target.value)}
                className="font-mono text-sm"
                required
              />
            </Field>
            <Field label={t("oversight.colType")}>
              <Select
                value={orgType}
                onChange={(e) =>
                  setOrgType(e.target.value as "ISSUER" | "VERIFIER" | "BOTH")
                }
              >
                <option value="ISSUER">Issuer</option>
                <option value="VERIFIER">Verifier</option>
                <option value="BOTH">Both</option>
              </Select>
            </Field>

            {notice && (
              <Alert variant={notice.ok ? "success" : "error"}>
                {notice.text}
              </Alert>
            )}

            <Button
              type="submit"
              loading={busy}
              disabled={!name || !onchainAddress}
              className="w-full"
            >
              <Icon name="plus-circle" size={16} />
              {busy ? t("oversight.submitting") : t("oversight.proposeBtn")}
            </Button>
          </form>
        </Panel>

        <Panel
          title={t("oversight.pendingTitle")}
          description={t("oversight.pendingSubtitle")}
        >
          {!pendingOrgs || pendingOrgs.length === 0 ? (
            <EmptyState
              icon={<Icon name="check-circle-2" size={26} />}
              title={t("oversight.pendingEmptyTitle")}
              description={t("oversight.pendingEmptyBody")}
            />
          ) : (
            <div className="space-y-3">
              {pendingOrgs.map((org) => (
                <div
                  key={org.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line bg-surface-sunken px-3.5 py-3"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {org.name}
                    </p>
                    {org.onchain_address && (
                      <CopyableValue
                        value={org.onchain_address}
                        kind="address"
                        href={addressUrl(org.onchain_address)}
                      />
                    )}
                  </div>
                  <Button
                    variant="success"
                    size="sm"
                    loading={approvingId === org.id}
                    onClick={() => handleApprove(org.id)}
                  >
                    <Icon name="check" size={14} />
                    {t("oversight.approveBtn")}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div>
        <h2 className="mb-3 text-md font-semibold text-ink">
          {t("oversight.allOrgsTitle")}
        </h2>
        <DataTable
          columns={orgColumns}
          rows={allOrgs || []}
          getRowKey={(org) => org.id}
          loading={loadingOrgs}
          caption={t("oversight.allOrgsTitle")}
          empty={
            <EmptyState
              icon={<Icon name="building-2" size={26} />}
              title={t("oversight.orgsEmpty")}
            />
          }
        />
      </div>
    </div>
  );
}
