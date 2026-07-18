// Hand-written TypeScript mirrors of the backend snapshot contract. These must
// track tata_backend/simulation.py::Simulation.snapshot() and
// network.py::network_json() exactly. No `any`.

export type RouteId = "A" | "B" | "C";
export type ProfileId = "family" | "ev_owner" | "commuter";
export type EventType =
  | "hard_braking"
  | "suspension_shock"
  | "wheel_slip"
  | "sustained_slow";
export type HazardKind =
  | "waterlogging"
  | "pothole_cluster"
  | "blind_curve"
  | "loose_gravel";

export interface LatLngLiteral {
  lat: number;
  lng: number;
}

export interface RouteMeta {
  id: RouteId;
  name: string;
  via: string;
  base_minutes: number;
  segment_ids: string[];
}

export interface SegmentMeta {
  id: string;
  route_id: RouteId;
  index: number;
  length_m: number;
  center: LatLngLiteral;
  points: LatLngLiteral[];
}

export interface ChargerMeta {
  id: string;
  name: string;
  route_id: RouteId;
  reliability: number;
  stalls: number;
  lat: number;
  lng: number;
}

export interface NetworkPayload {
  origin: LatLngLiteral;
  destination: LatLngLiteral;
  baseline: {
    comfort: number;
    safety: number;
    ev_efficiency: number;
    flood_risk: number;
  };
  routes: RouteMeta[];
  segments: SegmentMeta[];
  chargers: ChargerMeta[];
}

export interface EgoStatus {
  battery_pct?: number;
  occupants?: number;
  label: string;
}

export interface EgoVehicleView {
  id: string;
  kind: "ego";
  profile_id: ProfileId;
  model: string;
  route_id: RouteId;
  lat: number;
  lng: number;
  heading: number;
  status: EgoStatus;
}

export interface FleetContribution {
  segment_id: string;
  condition: string | null;
}

export interface FleetVehicleView {
  id: string;
  kind: "fleet";
  route_id: RouteId;
  lat: number;
  lng: number;
  heading: number;
  contributing: FleetContribution;
}

export type VehicleView = EgoVehicleView | FleetVehicleView;

export interface EdgeEventView {
  event_id: string;
  pseudonym: string;
  route_id: RouteId;
  segment_id: string;
  event_type: EventType;
  severity: number;
  lat: number;
  lng: number;
  tick: number;
  label: string;
}

export interface SegmentDNA {
  comfort: number;
  safety: number;
  ev_efficiency: number;
  flood_risk: number;
  confidence: number;
  active_conditions: string[];
}

export interface RouteScores {
  comfort: number;
  safety: number;
  ev_efficiency: number;
  flood_risk: number;
}

export interface Alternative {
  route_id: RouteId;
  cost: number;
  eta_minutes: number;
}

export interface Recommendation {
  profile_id: ProfileId;
  route_id: RouteId;
  route_name: string;
  eta_minutes: number;
  cost: number;
  scores: RouteScores;
  reasons: string[];
  alternatives: Alternative[];
}

export interface Confirmation {
  segment_id: string;
  event_type: EventType;
  tick: number;
  reporter_count: number;
  confidence: number;
  label: string;
}

export interface HazardView {
  id: string;
  kind: HazardKind;
  event_type: EventType;
  lat: number;
  lng: number;
  segment_id: string;
  label: string;
  placed_by: "seed" | "judge";
  confirmed: boolean;
  reporter_count: number;
}

export interface AblationDelta {
  route_with_dna: RouteId;
  route_without_dna: RouteId;
  changed: boolean;
}

export interface Metrics {
  ticks_elapsed: number;
  edge_events_total: number;
  spurious_events_total: number;
  confirmations_total: number;
  mean_confirmation_latency_ticks: number;
  false_confirm_rate: number;
  noise_level: number;
  hazard_exposure_by_profile: Record<ProfileId, number>;
  ablation_delta: Record<ProfileId, AblationDelta>;
}

export interface Snapshot {
  tick: number;
  running: boolean;
  use_road_dna: boolean;
  speed_interval: number;
  vehicles: VehicleView[];
  recent_events: EdgeEventView[];
  road_dna: Record<string, SegmentDNA>;
  recommendations: Recommendation[];
  confirmations: Confirmation[];
  hazards: HazardView[];
  metrics: Metrics;
}

// Client -> server commands.
export type Command =
  | { cmd: "pause" }
  | { cmd: "resume" }
  | { cmd: "reset" }
  | { cmd: "speed"; value: number }
  | { cmd: "ablation"; value: boolean }
  | { cmd: "noise"; value: number }
  | { cmd: "add_hazard"; lat: number; lng: number; kind: HazardKind }
  | { cmd: "remove_hazard"; id: string }
  | { cmd: "clear_hazards" };

export interface Ack {
  type: "ack";
  cmd: string;
  ok: boolean;
  error: string | null;
}

export type ServerMessage =
  | { type: "network"; data: NetworkPayload }
  | { type: "snapshot"; data: Snapshot }
  | Ack;

export type ConnectionStatus = "connecting" | "live" | "reconnecting" | "closed";
