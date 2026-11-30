import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { citizenApi } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { useWallet } from "../../hooks/useWallet";
import { useToast } from "../../context/ToastProvider";
import { useT } from "../../i18n/I18nProvider";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { StatusPill } from "../../components/ui/StatusPill";
import { CopyableValue } from "../../components/ui/CopyableValue";
import { Skeleton } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/EmptyState";
import { Icon } from "../../components/ui/Icon";
import type { Credential } from "../../types";
import { ethers } from "ethers";

const EXPIRY_OPTIONS = [
  { val: 15, key: "expiry.15m" },
  { val: 60, key: "expiry.1h" },
  { val: 1440, key: "expiry.24h" },
];

export default function ShareCredential() {
  const { t } = useT();
  const location = useLocation();
  const preselect = (location.state as { preselect?: string } | null)?.preselect;

  const { run: fetchCredentials, data: credentials, loading } = useApi<Credential[]>(
    citizenApi.listMyCredentials
  );
  const { signMessage } = useWallet();
  const { addToast } = useToast();

  const [selected, setSelected] = useState<string[]>(preselect ? [preselect] : []);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [expiryMinutes, setExpiryMinutes] = useState(15);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasMetaMask =
    typeof window !== "undefined" && Boolean((window as { ethereum?: unknown }).ethereum);

  useEffect(() => {
    fetchCredentials();
  }, [fetchCredentials]);

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleShare() {
    setBusy(true);
    setError(null);
    try {
      const message = `CiviLedger consent to share credentials: ${selected.join(",")} at ${new Date().toISOString()}`;
      const consentHash = ethers.keccak256(ethers.toUtf8Bytes(message));

      let signature: string;
      if (hasMetaMask) {
        signature = await signMessage(message);
      } else {
        signature = "demo-consent-" + Date.now();
      }

      const { data } = await citizenApi.createPresentation({
        credential_ids: selected,
        consent_signature: signature,
        consent_hash: consentHash,
        expiry_minutes: expiryMinutes,
      });

      setShareUrl(data.shareUrl);
      setShareToken(data.shareUrl?.replace("/verify/", "") || null);
      setQrDataUrl(data.qrDataUrl);
      addToast(t("share.toastCreated"), "success");
    } catch (err: any) {
      setError(
        err?.response?.data?.error || err?.message || t("share.errorFailed")
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={t("share.title")}
        description={t("share.subtitle")}
        backTo="/citizen"
        backLabel={t("citizen.backToWallet")}
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Builder column */}
        <div className="space-y-5">
          <Panel title={t("share.selectTitle")}>
            {loading && (
              <div className="space-y-2.5">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            )}

            {!loading && (!credentials || credentials.length === 0) && (
              <EmptyState
                icon={<Icon name="wallet" size={24} />}
                title={t("citizen.emptyTitle")}
                description={t("citizen.emptyBody")}
              />
            )}

            {!loading && credentials && credentials.length > 0 && (
              <div className="flex flex-col gap-2.5">
                {credentials.map((c) => {
                  const checked = selected.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-control border px-4 py-3 transition-all duration-150 ${
                        checked
                          ? "border-accent-border bg-accent-quiet"
                          : "border-line bg-surface hover:border-line-strong hover:bg-surface-sunken"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(c.id)}
                          className="h-4 w-4 accent-[var(--accent)]"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-ink">
                            {c.CredentialType?.display_name ||
                              c.credential_type_id}
                          </span>
                          <span className="block truncate text-xs text-ink-muted">
                            {c.issuer?.name || c.issuer_org_id}
                          </span>
                        </span>
                      </span>
                      <StatusPill status={c.status_cache} />
                    </label>
                  );
                })}
              </div>
            )}
          </Panel>

          <Panel title={t("share.expiryTitle")}>
            <div className="flex flex-wrap gap-2">
              {EXPIRY_OPTIONS.map((opt) => {
                const active = expiryMinutes === opt.val;
                return (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setExpiryMinutes(opt.val)}
                    className={`rounded-control border px-3.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? "border-accent-border bg-accent-quiet text-accent"
                        : "border-line bg-surface-sunken text-ink-muted hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    {t(opt.key)}
                  </button>
                );
              })}
            </div>

            {!hasMetaMask && (
              <Alert variant="info" className="mt-4">
                {t("share.demoConsentNote")}
              </Alert>
            )}

            {error && (
              <Alert variant="error" className="mt-4">
                {error}
              </Alert>
            )}

            <div className="mt-5">
              <Button
                onClick={handleShare}
                disabled={!selected.length}
                loading={busy}
                className="w-full"
              >
                <Icon name="qr-code" size={16} />
                {busy
                  ? t("share.creating")
                  : hasMetaMask
                    ? t("share.generateMetaMask")
                    : t("share.generate")}
              </Button>
            </div>
          </Panel>
        </div>

        {/* Result column */}
        <div>
          <Panel
            title={t("share.previewTitle")}
            description={t("share.previewSubtitle")}
          >
            {!shareUrl ? (
              <EmptyState
                icon={<Icon name="qr-code" size={32} />}
                title={t("share.emptyPreviewTitle")}
                description={t("share.emptyPreviewBody")}
              />
            ) : (
              <div className="space-y-5">
                <Alert variant="success" title={t("share.createdTitle")} />

                {qrDataUrl && (
                  <div className="flex flex-col items-center rounded-container border border-line bg-surface-sunken p-5">
                    {/* Always keep a white quiet zone around the QR code for dark-mode scanning */}
                    <div className="rounded-control bg-white p-3 shadow-sm">
                      <img
                        src={qrDataUrl}
                        alt="Presentation QR code"
                        className="h-44 w-44"
                      />
                    </div>
                    <p className="mt-3 text-xs text-ink-muted">
                      {t("share.qrHint")}
                    </p>
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <p className="mb-1 text-xs font-medium text-ink-muted">
                      {t("share.urlLabel")}
                    </p>
                    <CopyableValue
                      value={`${window.location.origin}${shareUrl}`}
                      kind="token"
                    />
                  </div>

                  {shareToken && (
                    <div>
                      <p className="mb-1 text-xs font-medium text-ink-muted">
                        {t("share.tokenLabel")}
                      </p>
                      <CopyableValue value={shareToken} kind="token" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
