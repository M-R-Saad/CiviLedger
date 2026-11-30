import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { credentialTypesApi, issuerApi } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { useToast } from "../../context/ToastProvider";
import { useT } from "../../i18n/I18nProvider";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { Field, Input, Select } from "../../components/ui/Field";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { Icon } from "../../components/ui/Icon";
import type { CredentialType } from "../../types";

// Pre-filled demo citizens for quick selection during demos.
// Addresses are Hardhat accounts 5, 6, 7 and must be EIP-55 checksummed exactly.
const DEMO_CITIZENS = [
  { label: "Ahnaf Tahmid", wallet: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc" },
  { label: "Sumaya Zaman", wallet: "0x976EA74026E726554dB657fA54763abd0C3a0aa9" },
  { label: "Shahriar Morshed", wallet: "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955" },
];

export default function IssueCredentialForm() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { t } = useT();
  const { run: fetchTypes, data: types } = useApi<CredentialType[]>(
    credentialTypesApi.list
  );

  const [typeCode, setTypeCode] = useState("");
  const [citizenWallet, setCitizenWallet] = useState("");
  const [payloadFields, setPayloadFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchTypes();
  }, [fetchTypes]);

  const selectedType = types?.find((item) => item.code === typeCode);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const { data } = await issuerApi.issueCredential({
        credential_type_code: typeCode,
        citizen_wallet_address: citizenWallet,
        payload: payloadFields,
      });
      const shortAnchor = data.onchain?.anchorId?.slice(0, 12) || "";
      addToast(
        t("issuer.toastIssued", { anchor: shortAnchor }),
        "success"
      );
      navigate("/issuer");
    } catch (err: any) {
      setError(err?.response?.data?.error || t("issuer.issueFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title={t("issuer.newTitle")}
        description={t("issuer.newSubtitle")}
        backTo="/issuer"
        backLabel={t("issuer.backToDashboard")}
      />

      <Panel>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Field label={t("issuer.typeLabel")} required>
            <Select
              value={typeCode}
              onChange={(e) => setTypeCode(e.target.value)}
              required
            >
              <option value="">{t("issuer.typePlaceholder")}</option>
              {types?.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.display_name}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label={t("issuer.walletLabel")}
            hint={t("issuer.walletHint")}
            required
          >
            <Input
              placeholder="0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc"
              value={citizenWallet}
              onChange={(e) => setCitizenWallet(e.target.value)}
              className="font-mono text-sm"
              required
            />
          </Field>

          <div className="rounded-control border border-line bg-surface-sunken p-3.5">
            <p className="mb-2 text-xs font-medium text-ink-muted">
              {t("issuer.quickPick")}
            </p>
            <div className="flex flex-wrap gap-2">
              {DEMO_CITIZENS.map((c) => {
                const active = citizenWallet === c.wallet;
                return (
                  <button
                    key={c.wallet}
                    type="button"
                    onClick={() => setCitizenWallet(c.wallet)}
                    className={`inline-flex items-center gap-1.5 rounded-control border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-accent-border bg-accent-quiet text-accent"
                        : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    <Icon name="user" size={13} />
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {selectedType && (
              <motion.fieldset
                key={selectedType.code}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-3 rounded-container border border-line bg-surface-sunken p-4"
              >
                <legend className="px-2 text-xs font-semibold text-ink-muted">
                  {selectedType.display_name}
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {Object.keys(selectedType.json_schema.fields).map((field) => (
                    <Field
                      key={field}
                      label={
                        <span className="capitalize">
                          {field.replace(/_/g, " ")}
                        </span>
                      }
                    >
                      <Input
                        value={payloadFields[field] || ""}
                        onChange={(e) =>
                          setPayloadFields((prev) => ({
                            ...prev,
                            [field]: e.target.value,
                          }))
                        }
                      />
                    </Field>
                  ))}
                </div>
              </motion.fieldset>
            )}
          </AnimatePresence>

          {error && <Alert variant="error">{error}</Alert>}

          <div className="flex justify-end gap-2 pt-1">
            <Button type="submit" loading={busy}>
              <Icon name="shield-check" size={16} />
              {busy ? t("issuer.issuing") : t("issuer.issueSubmit")}
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
