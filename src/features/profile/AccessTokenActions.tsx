import { Copy, KeyRound, RotateCw } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../app/providers/AuthProvider";
import { peekAccessToken, refreshAccessTokenManually } from "../../lib/blocks/auth";
import { ActionButton } from "../../shared/ui/ActionButton";
import { Alert } from "../../shared/ui/Alert";

type Status = { message: string; tone: "error" | "info" | "warn" } | undefined;

// In the default hosted-login flow the session lives in an httpOnly cookie
// this app cannot read, so there may be no bearer token to copy or refresh;
// say so instead of failing silently.
export function AccessTokenActions() {
  const { refresh: refreshSession } = useAuth();
  const [status, setStatus] = useState<Status>();
  const [refreshing, setRefreshing] = useState(false);

  async function copyToken() {
    const token = peekAccessToken();
    if (!token) {
      setStatus({ message: "No access token is available to this page: the session cookie is httpOnly, so the browser hides it from page scripts.", tone: "warn" });
      return;
    }
    try {
      await navigator.clipboard.writeText(token);
      setStatus({ message: "Access token copied to clipboard.", tone: "info" });
    } catch {
      setStatus({ message: "Could not write to the clipboard.", tone: "error" });
    }
  }

  async function refreshToken() {
    setRefreshing(true);
    try {
      const result = await refreshAccessTokenManually();
      await refreshSession();
      if (!result.ok) {
        setStatus({ message: `Refresh failed: ${result.message}`, tone: "error" });
      } else {
        setStatus({
          message: result.token
            ? "Access token refreshed."
            : "Session refreshed by IAM. The new token is in an httpOnly cookie, so it can't be copied from this page.",
          tone: "info"
        });
      }
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="panel">
      <div className="panel-title"><KeyRound size={16} /><span>Access token</span></div>
      <div className="page-actions">
        <ActionButton icon={<Copy size={16} />} onClick={copyToken} type="button">Copy access token</ActionButton>
        <ActionButton disabled={refreshing} icon={<RotateCw size={16} />} onClick={refreshToken} type="button">
          {refreshing ? "Refreshing..." : "Refresh access token"}
        </ActionButton>
      </div>
      {status ? <div role="status" style={{ marginTop: 12 }}><Alert tone={status.tone}>{status.message}</Alert></div> : null}
    </div>
  );
}
