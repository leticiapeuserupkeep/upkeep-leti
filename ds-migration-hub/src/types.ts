// Shape of a findings-only audit snapshot written by engine/run.cjs.

export type Action = 'keep' | 'replace' | 'adapt' | 'create' | 'review' | 'exclude';

export interface RepoRef {
  repo: string;
  branch: string;
  commit: string;
  commitDate: string;
}

export interface ScanSummary {
  files: number;
  parseErrors: number;
  jsx: number;
  layerTotals: Record<string, number>;
  hex: { files: number; values: number };
  px: { values: number };
  share: { ds: number; denominator: number; pct: number | null };
}

export interface MappingRule {
  id: string;
  ds: string;
  action: Action;
  why: string;
  instances: number;
  implementations: number;
  scenes: number;
  layers: string[];
  legacy: { layer: string; name: string; instances: number; paths: string[] }[];
}

export interface LongtailItem {
  layer: string;
  name: string;
  file: string;
  instances: number;
  scenes: number;
  class: string;
  imitates: string | null;
  action: Action;
}

export interface PropImpl {
  impl: string;
  n: number;
  direct: number;
  spread: number;
  mech: number;
  sem: number;
  missing: string[];
  badValues: string[];
  semTop: string[];
  mechTop: string[];
  examples: string[];
}

export interface PropSummary {
  ds: string;
  n: number;
  direct: number;
  spread: number;
  mech: number;
  sem: number;
  impls: PropImpl[];
}

export interface DsComponent {
  level: string;
  name: string;
  stories: number;
  tests: boolean;
  inReadme: boolean;
  onMain: boolean;
}

export interface Snapshot {
  meta: {
    id: string;
    createdAt: string;
    methodologyVersion: string;
    mappingVersion: string;
    scope: string;
    trigger: string;
    durationMs: number;
    product: RepoRef;
    ds: RepoRef;
    confidence: Record<string, string>;
  };
  scan: { product: ScanSummary; ds: ScanSummary };
  scenes: { scene: string; layers: Record<string, number>; total: number }[];
  mapping: { totalInstances: number; byAction: Record<Action, number>; rules: MappingRule[] };
  longtail: LongtailItem[];
  props: PropSummary[];
  dsApi: Record<string, { found: boolean; props: Record<string, string[] | null>; bases: string[]; omitted: string[] }>;
  dsInventory: DsComponent[];
  routes: { paths: number; guards: number };
  screens: {
    routes: number;
    reachableFiles: number;
    totals: StatusCounts;
    list: Screen[];
    /** Per section, files shared by several screens counted once. Missing in snapshots before methodology 0.3.0. */
    /** All screens' items, each file counted once (methodology 0.3.0+). */
    items?: ScreenItem[];
    sections?: SectionData[];
    gaps?: { create: Gap[]; review: Gap[] };
  };
}

/** applied = already a DS component · change = replace/adapt to an existing DS component · create = DS has no component yet · review = needs a person · ok = no change needed */
export type ItemStatus = 'applied' | 'change' | 'create' | 'review' | 'ok';
export type StatusCounts = Record<ItemStatus, number>;

export interface ScreenItem {
  status: ItemStatus;
  name: string;
  layer: string;
  ds: string | null;
  action: string;
  rule: string | null;
  n: number;
}

export interface Screen {
  entry: string;
  component: string;
  scene: string;
  scenesUsed: string[];
  routes: { key: string; path: string | null; guarded: boolean }[];
  files: number;
  counts: StatusCounts;
  items: ScreenItem[];
}

export interface RunIndexEntry {
  id: string;
  createdAt: string;
  scope: string;
  trigger: string;
  methodologyVersion: string;
  product: { branch: string; commit: string };
  ds: { branch: string; commit: string };
}

export interface SectionData {
  scene: string;
  files: number;
  counts: StatusCounts;
  items: ScreenItem[];
}

/** Something that blocks migration: a DS component that does not exist yet (create) or a decision (review). */
export interface Gap {
  id: string;
  name: string;
  why: string | null;
  instances: number;
  legacy: { name: string; n: number }[];
  screens: number;
  sections: string[];
}
