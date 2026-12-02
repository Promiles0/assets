/*
  Portal settings — the only file the network team needs to edit.

  mode:
    "demo"     → Design preview. The button simulates a connection and
                 grants NO internet. Safe for testing anywhere.
    "mikrotik" → Real login through MikroTik Hotspot (trial / free access).
                 Only switch this on once the page is uploaded to the router.

  No passwords, API keys or admin credentials ever belong in this file.
*/
window.PORTAL_CONFIG = {
  mode: "demo",
  timeoutMs: 15000 // show the error state if the gateway does not respond
};
