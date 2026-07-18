import type { ProfileId } from "@/lib/types";

// Static presentation metadata for the driver profiles (labels only — no
// colours, no scoring). The scoring lives entirely in the backend.
export const PROFILE_META: Record<ProfileId, { name: string; detail: string }> = {
  family: { name: "Family driver", detail: "2 kids on board" },
  ev_owner: { name: "EV owner", detail: "Nexon EV · 18% battery" },
  commuter: { name: "Daily commuter", detail: "Fastest way home" },
};

export const PROFILE_ORDER: ProfileId[] = ["family", "ev_owner", "commuter"];

// Stated, labelled assumption for translating ticks to wall-clock in the UI.
export const SECONDS_PER_TICK = 8;
