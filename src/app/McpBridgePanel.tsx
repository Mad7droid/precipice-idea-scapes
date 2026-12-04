import { Button } from "@/design/Button";
import type { McpBridge } from "@/mcp/bridge";

export function McpBridgePanel({
  bridge,
  /** Inside the settings dialog the section already has a heading and a divider of its own. */
  embedded = false,
}: {
  bridge: McpBridge;
  embedded?: boolean;
}) {
  const connected = bridge.status === "connected";

  return (
    <section
      className={embedded ? "" : "mt-5 border-t border-subtle pt-4"}
      aria-labelledby="claude-mcp-heading"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 id="claude-mcp-heading" className={embedded ? "sr-only" : "text-sm text-fg"}>
            Agent connection
          </h3>
          <p className={embedded ? "text-xs text-fg-secondary" : "mt-1 text-xs text-fg-tertiary"}>
            Pair this browser tab with a running Precipice MCP bridge. This gives an agent canvas
            access; choose the model for Scapi separately in Settings → AI.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void (connected ? bridge.disconnect() : bridge.connect())}
          disabled={bridge.status === "connecting"}
        >
          {bridge.status === "connecting" ? "Connecting…" : connected ? "Disconnect" : "Connect"}
        </Button>
      </div>

      {bridge.status === "unavailable" && (
        <p className="mt-2 text-xs text-danger">
          The local MCP bridge is unreachable at 127.0.0.1:38383. Start the Precipice MCP server
          through your agent, then retry. In a source checkout, configure the agent to run node with
          the absolute path to mcp/server.mjs. Restart that agent after changing its MCP
          configuration.
        </p>
      )}

      {connected && bridge.pairingCode && (
        <>
          <p className="mt-3 text-xs text-fg-secondary">
            In Codex or Claude, call <code className="mono">pair_with_precipice</code> with this
            code:
          </p>
          <p className="mono mt-1 select-all text-base tracking-[0.18em] text-fg">
            {bridge.pairingCode}
          </p>
          <label className="mt-3 flex cursor-pointer items-start gap-2 text-xs text-fg-secondary">
            <input
              type="checkbox"
              checked={bridge.directApply}
              onChange={(event) => bridge.setDirectApply(event.target.checked)}
              className="mt-0.5"
            />
            <span>
              Apply agent changes immediately. Leave this off to review each requested batch first.
            </span>
          </label>
        </>
      )}

      {bridge.pending.length > 0 && (
        <div className="mt-3 rounded-md border border-subtle bg-raised p-3">
          <p className="text-xs text-fg">
            {bridge.pending.length} agent {bridge.pending.length === 1 ? "change" : "changes"} ready
            to review
          </p>
          <div className="mt-2 flex gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => bridge.pending.forEach((command) => bridge.applyPending(command.id))}
            >
              Apply all
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => bridge.pending.forEach((command) => bridge.rejectPending(command.id))}
            >
              Reject all
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
