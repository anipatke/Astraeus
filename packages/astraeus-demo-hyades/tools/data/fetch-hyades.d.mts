export const VIZIER_ASU: string;
export const SOURCE_TABLE: string;
export const CLUSTER_NAME: string;
export const OUTPUT_FILE: string;
export const COLUMNS: readonly (readonly [string, string])[];
export const OUTPUT_COLUMNS: readonly string[];
export const LIMITS: { readonly maxParallaxErrorFraction: number; readonly minParallaxMas: number; readonly maxParallaxMas: number };
export function membersUrl(): string;
export function clustersUrl(): string;
export function parseTsv(text: string): Record<string, string>[];
export function memberRow(record: Record<string, string>): [string, number, number, number, number, number, number, number, number];
export interface HyadesExtract {
  provenance: Record<string, unknown>;
  columns: readonly string[];
  rows: ReturnType<typeof memberRow>[];
}
export function buildExtract(membersText: string, clustersText: string, fetchedAt: string): HyadesExtract;
