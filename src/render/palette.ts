import type { SchemeName } from "./types";

// Melomaniac ui/theme/tokens.py, Sala base tokens (ARGB converted to CSS RGB).
const sala = {
  background: "#000000",
  panel: "#080808",
  inset: "#050608",
  surface: "#111118",
  list: "#161622",
  chip: "#1A1A22",
  paper: "#E9E2D0",
  paperShadow: "#224799",
  hanko: "#D9443B",
  disc: "#060609",
  primary: "#4F8BFF",
  onPrimary: "#06101F",
  accentDim: "#2D5FCC",
  accentHalo: "#2A3F5C",
  outline: "#3D4455",
  outlineVariant: "#2A3040",
  rowBorder: "#252530",
  onSurface: "#F2EDE4",
  onSurfaceVariant: "#848DA1",
};

// Keep the old arguments so profiles exported by the original editor still load.
export function palette(_seed: string, _scheme: SchemeName, _dark: boolean) {
  return {
    ...sala,
    // Legacy role names used by the editor's stylesheet.
    primaryContainer: sala.accentHalo,
    onPrimaryContainer: sala.onSurface,
    secondary: sala.onSurfaceVariant,
    onSecondary: sala.panel,
    secondaryContainer: sala.chip,
    onSecondaryContainer: sala.onSurface,
    tertiary: sala.paper,
    onTertiary: sala.panel,
    tertiaryContainer: sala.list,
    onTertiaryContainer: sala.onSurface,
    error: "#FF4444",
    surfaceContainerLowest: sala.background,
    surfaceContainerLow: sala.panel,
    surfaceContainer: sala.surface,
    surfaceContainerHigh: sala.list,
    surfaceContainerHighest: sala.chip,
    inverseSurface: sala.paper,
    inverseOnSurface: sala.panel,
    shadow: sala.background,
    scrim: sala.background,
  };
}
