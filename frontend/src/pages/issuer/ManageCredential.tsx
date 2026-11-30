import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { issuerApi } from "../../services/api";
import { useToast } from "../../context/ToastProvider";
import { useT } from "../../i18n/I18nProvider";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { Field, Textarea } from "../../components/ui/Field";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Icon } from "../../components/ui/Icon";

export default function ManageCredential() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { t } = useT();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  async function handleAction(action: "SUSPEND" | "REACTIVATE" | "REVOKE") {
    if (!id) return;
    setBusy(true);
    try {
      await issuerApi.changeStatus(id, action, reason);
      addToast(
        t(`issuer.toast.${action}`),
        action === "REVOKE" ? "warning" : "success"
      );
      setConfirmRevoke(false);
      navigate("/issuer");
    } catch (err: any) {
      addToast(
        err?.response?.data?.error || t("issuer.actionFailed"),
        "error"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title={t("issuer.manageTitle")}
        description={t("issuer.manageSubtitle")}
        backTo="/issuer"
        backLabel={t("issuer.backToDashboard")}
      />

      <Panel>
        <div className="space-y-4">
          <Field
            label={t("issuer.reasonLabel")}
            hint={t("issuer.reasonHint")}
          >
            <Textarea
              placeholder={t("issuer.reasonPlaceholder")}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </Field>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Button
              variant="warning"
              disabled={busy}
              onClick={() => handleAction("SUSPEND")}
            >
              <Icon name="pause-circle" size={16} />
              {t("issuer.suspend")}
            </Button>
            <Button
              variant="success"
              disabled={busy}
              onClick={() => handleAction("REACTIVATE")}
            >
              <Icon name="rotate-ccw" size={16} />
              {t("issuer.reactivate")}
            </Button>
            <Button
              variant="danger"
              disabled={busy}
              onClick={() => setConfirmRevoke(true)}
            >
              <Icon name="shield-off" size={16} />
              {t("issuer.revoke")}
            </Button>
          </div>
        </div>
      </Panel>

      <Modal
        open={confirmRevoke}
        onClose={() => !busy && setConfirmRevoke(false)}
        title={t("issuer.revokeConfirmTitle")}
        description={t("issuer.revokeConfirmBody")}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => setConfirmRevoke(false)}
            >
              {t("action.cancel")}
            </Button>
            <Button
              variant="danger"
              loading={busy}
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
