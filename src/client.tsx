import { render } from "hono/jsx/dom";
import { computed, effect, signal } from "hono/jsx/signal";
import type { ReadonlySignal, Signal } from "hono/jsx/signal";

function getChannelIdFromLocation(): string {
  return window.location.pathname.replace(/^\//, "").split("/")[0] ?? "";
}

function getTitleFromLocation(): string {
  return new URLSearchParams(window.location.search).get("title") ?? "";
}

// Path and query of this worker for the given form values. It is both the
// address of the settings page and, behind the origin, the URL for Notion.
function relayPath(channelId: string, title: string): string {
  return title ? `/${channelId}?title=${encodeURIComponent(title)}` : `/${channelId}`;
}

function GitHubIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      style={{ display: "block" }}
      aria-label="GitHub Repository"
    >
      <title>GitHub Repository</title>
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Copy URL"
    >
      <title>Copy URL</title>
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function GitHubLink() {
  const hovered = signal(false);

  return (
    <a
      href="https://github.com/nakanoasaservice/notion-to-discord-bot"
      target="_blank"
      rel="noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        color: "#37352f",
        textDecoration: "none",
        transition: "opacity 0.2s",
        opacity: hovered.value ? 0.7 : 1,
      }}
      onMouseEnter={() => {
        hovered.value = true;
      }}
      onMouseLeave={() => {
        hovered.value = false;
      }}
    >
      <GitHubIcon />
    </a>
  );
}

function ChannelIdField({
  channelId,
  isValid,
}: {
  channelId: Signal<string>;
  isValid: ReadonlySignal<boolean>;
}) {
  const inputStyle = computed(() => ({
    width: "100%",
    padding: "0.75rem",
    borderRadius: "4px",
    border: `1px solid ${isValid.value ? "#ccc" : "#d32f2f"}`,
    fontSize: "1rem",
    boxSizing: "border-box",
  }));

  return (
    <div style={{ flex: "1 1 300px" }}>
      <label
        htmlFor="channelId"
        style={{
          display: "block",
          marginBottom: "0.5rem",
          fontWeight: "bold",
        }}
      >
        Discord Channel ID <span style={{ color: "red" }}>*</span>
      </label>
      <input
        type="number"
        inputMode="numeric"
        id="channelId"
        placeholder="e.g. 1234567890123456789"
        value={channelId}
        onInput={(e) => {
          if (e.currentTarget instanceof HTMLInputElement) {
            channelId.value = e.currentTarget.value;
          }
        }}
        style={inputStyle}
      />
      <small
        style={{
          color: "#666",
          display: "block",
          marginTop: "0.25rem",
        }}
      >
        Right-click channel → "Copy Channel ID"
      </small>
    </div>
  );
}

function TitleField({ title }: { title: Signal<string> }) {
  return (
    <div style={{ flex: "1 1 300px" }}>
      <label
        htmlFor="title"
        style={{
          display: "block",
          marginBottom: "0.5rem",
          fontWeight: "bold",
        }}
      >
        Custom Title (Optional)
      </label>
      <textarea
        id="title"
        rows={1}
        value={title}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
          }
        }}
        onInput={(e) => {
          if (e.currentTarget instanceof HTMLTextAreaElement) {
            // Pasted text can contain newlines. Write the result back too:
            // the signal does not update the field when its value is unchanged.
            const singleLine = e.currentTarget.value.replace(/\n/g, "");
            e.currentTarget.value = singleLine;
            title.value = singleLine;
          }
        }}
        placeholder="e.g. Task Updated"
        style={{
          width: "100%",
          padding: "0.75rem",
          borderRadius: "4px",
          border: "1px solid #ccc",
          fontSize: "1rem",
          boxSizing: "border-box",
          resize: "none",
          overflowWrap: "break-word",
          wordBreak: "break-word",
          whiteSpace: "pre-wrap",
          fieldSizing: "content",
        }}
      />
      <small
        style={{
          color: "#666",
          display: "block",
          marginTop: "0.25rem",
        }}
      >
        A title to display at the top of the Discord embed.
      </small>
    </div>
  );
}

function GeneratedUrl({
  channelId,
  title,
  isValid,
}: {
  channelId: ReadonlySignal<string>;
  title: ReadonlySignal<string>;
  isValid: ReadonlySignal<boolean>;
}) {
  const copyState = signal<"idle" | "copied" | "failed">("idle");
  const canCopy = computed(() => channelId.value !== "" && isValid.value);
  const generatedUrl = computed(() =>
    canCopy.value ? window.location.origin + relayPath(channelId.value, title.value) : "",
  );
  // What the output box shows: the URL for Notion, or why there is none yet.
  const outputText = computed(() => {
    if (canCopy.value) return generatedUrl.value;
    return isValid.value
      ? "Please enter a Channel ID"
      : "Please enter a valid 17-19 digit Channel ID";
  });
  const cannotCopy = computed(() => !canCopy.value);

  const labelStyle = computed(() => ({
    display: "block",
    marginBottom: "0.5rem",
    fontWeight: "bold",
    color: isValid.value ? "#2e7d32" : "#d32f2f",
  }));
  const labelText = computed(() => (isValid.value ? "Your Webhook URL" : "Invalid Channel ID"));
  const outputStyle = computed(() => ({
    flex: "1 1 0",
    minWidth: "0",
    display: "flex",
    alignItems: "center",
    padding: "0.75rem 0.875rem",
    backgroundColor: "#fff",
    borderRadius: "6px",
    fontSize: "0.9rem",
    wordBreak: "break-all",
    border: "1px solid #ddd",
    fontFamily: "monospace",
    minHeight: "2.75rem",
    color: canCopy.value ? "#333" : "#999",
    cursor: canCopy.value ? "pointer" : "not-allowed",
    boxSizing: "border-box",
    textAlign: "left",
    appearance: "none",
  }));
  const copyButtonStyle = computed(() => ({
    padding: "0.75rem",
    backgroundColor: canCopy.value ? "#2e7d32" : "#a5d6a7",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: canCopy.value ? "pointer" : "not-allowed",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "44px",
    width: "44px",
  }));
  const noteStyle = computed(() => ({
    color: copyState.value === "failed" ? "#d32f2f" : "#2e7d32",
    display: "block",
    marginTop: "0.5rem",
    fontWeight: "bold",
    visibility: copyState.value === "idle" ? "hidden" : "visible",
    opacity: copyState.value === "idle" ? 0 : 1,
    transition: "opacity 0.2s ease-in-out",
    minHeight: "1.2rem",
  }));
  const noteText = computed(() =>
    copyState.value === "copied" ? "Copied!" : copyState.value === "failed" ? "Failed to copy" : "",
  );

  // Show the copy result for a moment, then hide it again. The timer is
  // cleared when the state changes again or the component unmounts.
  effect(() => {
    const state = copyState.value;
    const timer =
      state === "idle"
        ? undefined
        : window.setTimeout(
            () => {
              copyState.value = "idle";
            },
            state === "copied" ? 1500 : 2000,
          );
    return () => window.clearTimeout(timer);
  });

  const copyToClipboard = async () => {
    if (!generatedUrl.value) return;
    try {
      await navigator.clipboard.writeText(generatedUrl.value);
      copyState.value = "copied";
    } catch (err) {
      console.error("Failed to copy:", err);
      copyState.value = "failed";
    }
  };

  return (
    <div style={{ marginTop: "2rem" }}>
      {/* Not a <label>: the output is a pair of buttons, not a form field. */}
      <div id="generatedUrlLabel" style={labelStyle}>
        {labelText}
      </div>
      <div
        role="group"
        aria-labelledby="generatedUrlLabel"
        style={{
          display: "flex",
          gap: "0.5rem",
        }}
      >
        <button
          type="button"
          onClick={copyToClipboard}
          disabled={cannotCopy}
          aria-label="Copy Webhook URL"
          style={outputStyle}
        >
          {outputText}
        </button>
        <button
          type="button"
          onClick={copyToClipboard}
          disabled={cannotCopy}
          style={copyButtonStyle}
          aria-label="Copy URL"
        >
          <CopyIcon />
        </button>
      </div>
      <small style={noteStyle}>{noteText}</small>
    </div>
  );
}

function App() {
  // The form values. Components bind these signals (and values computed from
  // them) straight to DOM properties, so typing updates only those properties
  // and no component re-renders.
  const channelId = signal(getChannelIdFromLocation());
  const title = signal(getTitleFromLocation());
  const isValid = computed(() => channelId.value === "" || /^\d{17,19}$/.test(channelId.value));

  // Keep the address bar in sync with the form values.
  effect(() => {
    const newUrl = relayPath(channelId.value, title.value);
    if (window.location.pathname + window.location.search !== newUrl) {
      window.history.replaceState(null, "", newUrl);
    }
  });

  // Follow URL changes made by the browser (back/forward).
  const onPopState = () => {
    channelId.value = getChannelIdFromLocation();
    title.value = getTitleFromLocation();
  };
  effect(() => {
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  });

  return (
    <div
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        maxWidth: "800px",
        margin: "0 auto",
        padding: "2rem",
        color: "#37352f",
      }}
    >
      <header style={{ marginBottom: "2rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>Notion to Discord Bot</h1>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          <GitHubLink />
          <a
            href="https://deploy.workers.cloudflare.com/?url=https%3A%2F%2Fgithub.com%2Fnakanoasaservice%2Fnotion-to-discord-bot"
            target="_blank"
            rel="noreferrer"
            style={{ display: "inline-block" }}
          >
            <img
              src="https://deploy.workers.cloudflare.com/button"
              alt="Deploy to Cloudflare Workers"
              style={{
                height: "32px",
                width: "auto",
                border: "none",
              }}
            />
          </a>
        </div>
        <p
          style={{
            fontSize: "0.9rem",
            color: "#666",
            marginBottom: "0.5rem",
          }}
        >
          👆 Click to deploy your own private instance to Cloudflare Workers instantly.
        </p>
        <p style={{ fontSize: "1.2rem", color: "#666" }}>
          Automatically forward Notion webhook events to Discord channels with beautifully formatted
          embeds.
        </p>
      </header>

      <main>
        <aside
          style={{
            marginBottom: "3rem",
            padding: "1rem 1.25rem",
            backgroundColor: "#eef3fd",
            border: "1px solid #c9d8f5",
            borderRadius: "8px",
          }}
        >
          <strong>💡 Don't want to invite a bot?</strong>
          <p style={{ margin: "0.5rem 0 0" }}>
            Try our sister project{" "}
            <a
              href="https://notion-to-discord-relay.naas.workers.dev/"
              target="_blank"
              rel="noreferrer"
              style={{ color: "#0066cc", textDecoration: "none", fontWeight: "bold" }}
            >
              Notion to Discord Relay
            </a>
            . It posts to Discord using a channel's Webhook URL, so there's no need to add a bot to
            your server.
          </p>
        </aside>

        <section style={{ marginBottom: "3rem" }}>
          <h2 style={{ borderBottom: "1px solid #eee", paddingBottom: "0.5rem" }}>How it works</h2>
          <p>
            This bot acts as a bridge between Notion and Discord. When you configure a webhook in
            Notion (e.g., from a database automation), it sends data to this worker, which formats
            it and posts it to your specified Discord channel.
          </p>
        </section>

        <section style={{ marginBottom: "3rem" }}>
          <h2 style={{ borderBottom: "1px solid #eee", paddingBottom: "0.5rem" }}>Setup Guide</h2>
          <ol style={{ paddingLeft: "1.5rem" }}>
            <li style={{ marginBottom: "0.5rem" }}>
              <strong>Invite the Bot:</strong>{" "}
              <a
                href="https://discord.com/oauth2/authorize?client_id=1314524073170042962&permissions=2048&integration_type=0&scope=bot"
                target="_blank"
                rel="noreferrer"
                style={{ color: "#0066cc", textDecoration: "none" }}
              >
                Click here to invite the bot to your Discord server
              </a>
              .
            </li>
            <li style={{ marginBottom: "0.5rem" }}>
              <strong>Get Channel ID:</strong> Enable Developer Mode in Discord, right-click your
              desired channel, and select "Copy Channel ID".
            </li>
            <li style={{ marginBottom: "0.5rem" }}>
              <strong>Generate Webhook URL:</strong> Use the form below to create your webhook URL.
            </li>
            <li style={{ marginBottom: "0.5rem" }}>
              <strong>Configure Notion:</strong> In your Notion database, go to Settings →
              Automations → New action → Send webhook, and paste the generated URL.
            </li>
          </ol>
        </section>

        <section
          style={{
            backgroundColor: "#f7f7f5",
            padding: "2rem",
            borderRadius: "8px",
            border: "1px solid #e0e0e0",
          }}
        >
          <h2
            style={{
              marginTop: 0,
              borderBottom: "1px solid #e0e0e0",
              paddingBottom: "0.5rem",
              marginBottom: "1.5rem",
            }}
          >
            Webhook URL Generator
          </h2>

          <div
            style={{
              display: "flex",
              gap: "1.5rem",
              flexWrap: "wrap",
              marginBottom: "1.5rem",
            }}
          >
            <ChannelIdField channelId={channelId} isValid={isValid} />
            <TitleField title={title} />
          </div>

          <GeneratedUrl channelId={channelId} title={title} isValid={isValid} />
        </section>
      </main>
    </div>
  );
}
const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");
render(<App />, root);
