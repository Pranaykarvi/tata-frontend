import { create } from "zustand";

import type {
  Command,
  ConnectionStatus,
  HazardKind,
  NetworkPayload,
  ProfileId,
  Snapshot,
} from "@/lib/types";
import { IraSocket, backendHttpBase, backendWsUrl } from "@/lib/ws";

interface IraState {
  socket: IraSocket | null;
  pollTimer: ReturnType<typeof setInterval> | null;
  network: NetworkPayload | null;
  snapshot: Snapshot | null;
  prevSnapshot: Snapshot | null;
  connectionStatus: ConnectionStatus;
  selectedProfileId: ProfileId | null;
  hazardPlacementMode: HazardKind | null;
  lastConfirmationTick: number;
  wsUrl: string;

  init: () => void;
  teardown: () => void;
  send: (cmd: Command) => void;
  selectProfile: (id: ProfileId | null) => void;
  setHazardPlacementMode: (kind: HazardKind | null) => void;
}

async function httpBootstrap(
  set: (partial: Partial<IraState> | ((s: IraState) => Partial<IraState>)) => void,
  get: () => IraState
): Promise<void> {
  const base = backendHttpBase();
  try {
    const [netRes, snapRes] = await Promise.all([
      fetch(`${base}/api/network`, { cache: "no-store", mode: "cors" }),
      fetch(`${base}/api/snapshot`, { cache: "no-store", mode: "cors" }),
    ]);
    if (netRes.ok && !get().network) {
      const network = (await netRes.json()) as NetworkPayload;
      set({ network });
    }
    if (snapRes.ok) {
      const snapshot = (await snapRes.json()) as Snapshot;
      set((s) => ({ prevSnapshot: s.snapshot, snapshot }));
    }
  } catch {
    // Backend still waking or CORS misconfigured.
  }
}

export const useIraStore = create<IraState>((set, get) => ({
  socket: null,
  pollTimer: null,
  network: null,
  snapshot: null,
  prevSnapshot: null,
  connectionStatus: "connecting",
  selectedProfileId: null,
  hazardPlacementMode: null,
  lastConfirmationTick: -1,
  wsUrl: "",

  init: () => {
    if (get().socket) return; // StrictMode double-mount guard
    const wsUrl = backendWsUrl();
    const socket = new IraSocket(wsUrl);
    socket.onNetwork = (network) => set({ network });
    socket.onSnapshot = (snapshot) =>
      set((s) => ({ prevSnapshot: s.snapshot, snapshot }));
    socket.onStatusChange = (connectionStatus) => {
      set({ connectionStatus });
      // When WS is live, stop HTTP polling; when it drops, resume.
      const { pollTimer } = get();
      if (connectionStatus === "live") {
        if (pollTimer) {
          clearInterval(pollTimer);
          set({ pollTimer: null });
        }
      } else if (!get().pollTimer) {
        const id = setInterval(() => {
          void httpBootstrap(set, get);
        }, 1500);
        set({ pollTimer: id });
        void httpBootstrap(set, get);
      }
    };
    set({ socket, wsUrl });
    socket.connect();
    // Immediate HTTP bootstrap so a healthy backend unblocks the UI
    // even if WebSocket upgrade is failing on the proxy.
    void httpBootstrap(set, get);
    const id = setInterval(() => {
      if (get().connectionStatus !== "live") void httpBootstrap(set, get);
    }, 1500);
    set({ pollTimer: id });
  },

  teardown: () => {
    const { socket, pollTimer } = get();
    socket?.close();
    if (pollTimer) clearInterval(pollTimer);
    set({ socket: null, pollTimer: null });
  },

  send: (cmd) => {
    get().socket?.send(cmd);
  },

  selectProfile: (id) =>
    set((s) => ({ selectedProfileId: s.selectedProfileId === id ? null : id })),

  setHazardPlacementMode: (kind) => set({ hazardPlacementMode: kind }),
}));
