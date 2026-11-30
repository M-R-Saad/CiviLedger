import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import { verifierApi } from "../../services/api";
import { useT } from "../../i18n/I18nProvider";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { StatsCard } from "../../components/ui/StatsCard";
import { Field, Input } from "../../components/ui/Field";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { Icon } from "../../components/ui/Icon";
import { StaggerGrid, StaggerItem } from "../../components/ui/Motion";

interface VerifierStats {
  totalVerifications: number;
  passed: number;
  failed: number;
}

export default function ScanPresentation() {
  const { t } = useT();
  const [token, setToken] = useState("");
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [stats, setStats] = useState<VerifierStats | null>(null);
  const navigate = useNavigate();
  const scannerRef = useRef<Html5Qrcode | null>(null);

  function extractToken(text: string): string {
    const match = text.match(/\/verify\/([a-zA-Z0-9]+)/);
    if (match) return match[1];
    return text.trim();
  }

  async function startScanning() {
    setCameraError(null);
    setScanning(true);

    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 240, height: 240 },
        },
        (decodedText) => {
          const extractedToken = extractToken(decodedText);
          setToken(extractedToken);
          scanner
            .stop()
            .then(() => {
              scanner.clear();
              setScanning(false);
              navigate(`/verifier/result/${extractedToken}`);
            })
            .catch(() => {
              setScanning(false);
              navigate(`/verifier/result/${extractedToken}`);
            });
        },
        () => {}
      );
    } catch (err: any) {
      setCameraError(err?.message || t("verifier.cameraUnavailable"));
      setScanning(false);
      if (scannerRef.current) {
        try {
          scannerRef.current.clear();
        } catch {
          /* ignore */
        }
      }
    }
  }

  function stopScanning() {
    if (scannerRef.current) {
      scannerRef.current
        .stop()
        .then(() => {
          scannerRef.current?.clear();
        })
        .catch(() => {});
      scannerRef.current = null;
    }
    setScanning(false);
  }

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    verifierApi
      .stats()
      .then((r) => setStats(r.data))
      .catch(() => {});
  }, []);

  function submitManual() {
    const clean = extractToken(token);
    if (clean) navigate(`/verifier/result/${clean}`);
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={t("verifier.scanTitle")}
        description={t("verifier.scanSubtitle")}
        actions={
          <Link to="/verifier/history" className="hover:no-underline">
            <Button variant="secondary" size="sm">
              <Icon name="history" size={15} />
              {t("nav.verificationHistory")}
            </Button>
          </Link>
        }
      />

      {stats && (
        <StaggerGrid className="mb-6 grid grid-cols-3 gap-3">
          <StaggerItem>
            <StatsCard
              label={t("stats.verified")}
              value={stats.totalVerifications}
              color="accent"
              icon="scan-line"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("stats.passed")}
              value={stats.passed}
              color="ok"
              icon="check-circle-2"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("stats.failed")}
              value={stats.failed}
              color="danger"
              icon="x-circle"
            />
          </StaggerItem>
        </StaggerGrid>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <Panel
          title={t("verifier.cameraTitle")}
          description={t("verifier.cameraSubtitle")}
        >
          <div className="space-y-4">
            <div
              className={`relative overflow-hidden rounded-container border border-line bg-surface-sunken ${
                scanning ? "block min-h-[250px]" : "hidden"
              }`}
            >
              <div id="qr-reader" className="w-full" />
            </div>

            {!scanning && (
              <div className="flex flex-col items-center justify-center rounded-container border border-dashed border-line-strong bg-surface-sunken px-4 py-10 text-center">
                <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border border-accent-border bg-accent-quiet text-accent">
                  <Icon name="camera" size={22} />
                </span>
                <p className="text-xs text-ink-muted">
                  {t("verifier.cameraIdle")}
                </p>
              </div>
            )}

            {!scanning ? (
              <Button onClick={startScanning} className="w-full">
                <Icon name="scan-line" size={16} />
                {t("verifier.startCamera")}
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={stopScanning}
                className="w-full"
              >
                <Icon name="square" size={15} />
                {t("verifier.stopCamera")}
              </Button>
            )}

            {cameraError && <Alert variant="error">{cameraError}</Alert>}
          </div>
        </Panel>

        <Panel
          title={t("verifier.manualTitle")}
          description={t("verifier.manualSubtitle")}
        >
          <div className="flex h-full flex-col justify-between gap-4">
            <Field label={t("verifier.tokenInputLabel")}>
              <Input
                placeholder={t("verifier.tokenPlaceholder")}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && token.trim()) {
                    submitManual();
                  }
                }}
              />
            </Field>
            <Button
              onClick={submitManual}
              disabled={!token.trim()}
              className="w-full"
            >
              <Icon name="shield-check" size={16} />
              {t("nav.verify")}
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
