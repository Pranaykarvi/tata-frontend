import type {
  Ack,
  Command,
  ConnectionStatus,
  NetworkPayload,
  ServerMessage,
  Snapshot,
} from "@/lib/types";

type NetworkCb = (n: NetworkPayload) => void;
type SnapshotCb = (s: Snapshot) => void;
type AckCb = (a: Ack) => void;
type StatusCb = (s: ConnectionStatus) => void;

const BASE_BACKOFF_MS = 800;
const MAX_BACKOFF_MS = 5000;

/**
 * A single reconnecting WebSocket to the iRA backend. Survives React
 * StrictMode's double-mount by refusing to open a second socket while one is
 * already connecting or open.
 */
export class IraSocket {
  private url: string;
  private ws: WebSocket | null = null;
  private backoff = BASE_BACKOFF_MS;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private closedByUser = false;

  onNetwork: NetworkCb | null = null;
  onSnapshot: SnapshotCb | null = null;
  onAck: AckCb | null = null;
  onStatusChange: StatusCb | null = null;

  constructor(url: string) {
    this.url = url;
  }

  getUrl(): string {
    return this.url;
  }

  connect(): void {
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return; // StrictMode double-mount guard
    }
    this.closedByUser = false;
    this.setStatus(this.backoff === BASE_BACKOFF_MS ? "connecting" : "reconnecting");

    let ws: WebSocket;
    try {
      ws = new WebSocket(this.url);
    } catch {
      this.setStatus("reconnecting");
      this.scheduleReconnect();
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      this.backoff = BASE_BACKOFF_MS;
      this.setStatus("live");
    };

    ws.onmessage = (ev: MessageEvent<string>) => {
      let msg: ServerMessage;
      try {
        msg = JSON.parse(ev.data) as ServerMessage;
      } catch {
        return;
      }
      if (msg.type === "network") this.onNetwork?.(msg.data);
      else if (msg.type === "snapshot") this.onSnapshot?.(msg.data);
      else if (msg.type === "ack") this.onAck?.(msg);
    };

    ws.onclose = () => {
      this.ws = null;
      if (this.closedByUser) {
        this.setStatus("closed");
        return;
      }
      this.setStatus("reconnecting");
      this.scheduleReconnect();
    };

    ws.onerror = () => {
      // onclose will fire next and schedule reconnect
      try {
        ws.close();
      } catch {
        /* ignore */
      }
    };
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.backoff = Math.min(MAX_BACKOFF_MS, this.backoff * 1.4);
      this.connect();
    }, this.backoff);
  }

  send(cmd: Command): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(cmd));
    }
  }

  close(): void {
    this.closedByUser = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.ws?.close();
    this.ws = null;
  }

  private setStatus(s: ConnectionStatus): void {
    this.onStatusChange?.(s);
  }
}

/** Normalize env mistakes: https→wss, http→ws, ensure trailing /ws. */
export function normalizeWsUrl(raw: string): string {
  let s = raw.trim();
  if (!s) return s;
  if (s.startsWith("https://")) s = "wss://" + s.slice("https://".length);
  else if (s.startsWith("http://")) s = "ws://" + s.slice("http://".length);
  // Page is https → never allow plain ws (browser blocks mixed content)
  if (
    typeof window !== "undefined" &&
    window.location.protocol === "https:" &&
    s.startsWith("ws://")
  ) {
    s = "wss://" + s.slice("ws://".length);
  }
  try {
    const u = new URL(s);
    if (!u.pathname || u.pathname === "/") u.pathname = "/ws";
    return u.toString().replace(/\/$/, "");
  } catch {
    return s;
  }
}

export function backendWsUrl(): string {
  if (process.env.NEXT_PUBLIC_BACKEND_WS) {
    return normalizeWsUrl(process.env.NEXT_PUBLIC_BACKEND_WS);
  }
  const httpBase = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (httpBase) {
    const u = new URL(httpBase.replace(/\/$/, ""));
    const proto = u.protocol === "https:" ? "wss:" : "ws:";
    return normalizeWsUrl(`${proto}//${u.host}/ws`);
  }
  return "ws://localhost:8000/ws";
}

/** HTTP origin of the API — used to ping /api/health and poll snapshots. */
export function backendHttpBase(): string {
  if (process.env.NEXT_PUBLIC_BACKEND_URL) {
    return process.env.NEXT_PUBLIC_BACKEND_URL.replace(/\/$/, "");
  }
  const ws = backendWsUrl();
  const asHttp = ws.replace(/^ws/i, "http");
  try {
    const u = new URL(asHttp);
    return `${u.protocol}//${u.host}`;
  } catch {
    return asHttp.replace(/\/ws\/?$/, "");
  }
}
