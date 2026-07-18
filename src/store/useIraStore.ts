import { create } from "zustand";

import type {
  Command,
  ConnectionStatus,
  HazardKind,
  NetworkPayload,
  ProfileId,
  Snapshot,
} from "@/lib/types";
import { IraSocket, backendWsUrl } from "@/lib/ws";

interface IraState {
  socket: IraSocket | null;
  network: NetworkPayload | null;
  snapshot: Snapshot | null;
  prevSnapshot: Snapshot | null;
  connectionStatus: ConnectionStatus;
  selectedProfileId: ProfileId | null;
  hazardPlacementMode: HazardKind | null;
  lastConfirmationTick: number;

  init: () => void;
  teardown: () => void;
  send: (cmd: Command) => void;
  selectProfile: (id: ProfileId | null) => void;
  setHazardPlacementMode: (kind: HazardKind | null) => void;
}

export const useIraStore = create<IraState>((set, get) => ({
  socket: null,
  network: null,
  snapshot: null,
  prevSnapshot: null,
  connectionStatus: "connecting",
  selectedProfileId: null,
  hazardPlacementMode: null,
  lastConfirmationTick: -1,

  init: () => {
    if (get().socket) return; // StrictMode double-mount guard
    const socket = new IraSocket(backendWsUrl());
    socket.onNetwork = (network) => set({ network });
    socket.onSnapshot = (snapshot) =>
      set((s) => ({ prevSnapshot: s.snapshot, snapshot }));
    socket.onStatusChange = (connectionStatus) => set({ connectionStatus });
    set({ socket });
    socket.connect();
  },

  teardown: () => {
    const { socket } = get();
    socket?.close();
    set({ socket: null });
  },

  send: (cmd) => {
    get().socket?.send(cmd);
  },

  selectProfile: (id) =>
    set((s) => ({ selectedProfileId: s.selectedProfileId === id ? null : id })),

  setHazardPlacementMode: (kind) => set({ hazardPlacementMode: kind }),
}));
