import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { verifierApi } from "../../services/api";
import { useT } from "../../i18n/I18nProvider";
import { formatDateTime } from "../../lib/format";
import { txUrl } from "../../lib/explorer";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { StatusPill } from "../../components/ui/StatusPill";
import { CopyableValue } from "../../components/ui/CopyableValue";
import { EmptyState } from "../../components/ui/EmptyState";
import { Icon } from "../../components/ui/Icon";

interface HistoryRow {
  id: string;
  verified_at: string;
  result: string;
  onchain_receipt_tx?: string;
  Presentation?: { share_token?: string };
  presentation?: { share_token?: string };
}

export default function VerifierHistory() {
  const { t, lang } = useT();
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    verifierApi
      .history()
      .then((res) => setHistory(res.data))
      .catch((err) => console.error("Failed to load history", err))
      .finally(() => setLoading(false));
  }, []);

  const columns: Column<HistoryRow>[] = [
    {
      key: "verified_at",
      header: t("verifier.colDate"),
      render: (h) => (
        <span className="tabular-nums text-ink-muted">
          {formatDateTime(h.verified_at, lang)}
        </span>
      ),
    },
    {
      key: "result",
      header: t("verifier.colResult"),
      render: (h) => <StatusPill status={h.result} />,
    },
    {
      key: "tx",
      header: t("verifier.colReceiptTx"),
      render: (h) =>
        h.onchain_receipt_tx ? (
          <CopyableValue
            value={h.onchain_receipt_tx}
            kind="tx"
            href={txUrl(h.onchain_receipt_tx)}
          />
        ) : (
          <span className="text-ink-subtle">—</span>
        ),
    },
    {
      key: "token",
      header: t("verifier.colToken"),
      render: (h) => {
        const shareToken = (h.Presentation || h.presentation)?.share_token;
        return shareToken ? (
          <CopyableValue value={shareToken} kind="hash" />
        ) : (
          <span className="text-ink-subtle">—</span>
        );
      },
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (h) => {
        const shareToken = (h.Presentation || h.presentation)?.share_token;
        return shareToken ? (
          <Link
            to={`/verifier/result/${shareToken}`}
            className="rounded-control border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-surface-sunken hover:no-underline"
          >
            {t("action.view")}
          </Link>
        ) : null;
      },
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={t("verifier.historyTitle")}
        description={t("verifier.historySubtitle")}
        backTo="/verifier"
        backLabel={t("verifier.backToScanner")}
      />

      <DataTable
        columns={columns}
        rows={history}
        getRowKey={(h) => h.id}
        loading={loading}
        caption={t("verifier.historyTitle")}
        empty={
          <EmptyState
            icon={<Icon name="history" size={26} />}
            title={t("verifier.historyEmptyTitle")}
            description={t("verifier.historyEmptyBody")}
          />
        }
      />
    </div>
  );
}
