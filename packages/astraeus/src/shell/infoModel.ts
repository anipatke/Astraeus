import type { Provenance, ProvenanceSourceType } from "../core/provenance";
import type { ExperienceConfig } from "./experience";
import { provenanceAt, rateAt, spanProvenanceAt } from "../core/timeWindow";
import { findFeature } from "./bodyFeatures";
import { skyFigureById } from "./objectModel";
import { DEFAULT_TIME_LOOK, formatTime, formatWindowRate, type TimeLook } from "./timelineModel";

/** The badge text for each provenance status. The status is always written, never shown by colour alone. */
export const PROVENANCE_STATUS: Readonly<Record<ProvenanceSourceType, string>> = {
  ephemeris: "Ephemeris",
  observed: "Observed",
  reconstructed: "Reconstructed",
  modelled: "Modelled",
  illustrative: "Illustrative",
};

export interface ProvenanceView extends Provenance {
  readonly status: string;
  readonly knownLimitations: readonly string[];
}

export type InfoTarget =
  | { readonly kind: "object"; readonly id: string }
  | { readonly kind: "event"; readonly id: string }
  | { readonly kind: "window"; readonly id: string }
  /** A tagged place on a body; `id` is its key (`<body>:<place>`). */
  | { readonly kind: "feature"; readonly id: string };

export interface InfoFact {
  readonly label: string;
  readonly value: string | readonly string[];
}

export interface InfoView {
  readonly target: InfoTarget;
  readonly title: string;
  readonly subtitle?: string;
  readonly description?: string;
  /** Labelled values such as a window's start, end, peak and current rate. */
  readonly facts?: readonly InfoFact[];
  /** Null only when the experience configured none for this object or event. */
  readonly provenance: ProvenanceView | null;
}

export function provenanceView(provenance: Provenance, knownLimitations: readonly string[] = []): ProvenanceView {
  return { ...provenance, status: PROVENANCE_STATUS[provenance.sourceType], knownLimitations };
}

/**
 * What the info panel shows for a configured object, event or window, or null when the id is not configured.
 * A window's rate and source depend on `timeUtcMs`, the clock.
 */
export function infoView(
  experience: ExperienceConfig,
  target: InfoTarget,
  timeUtcMs?: number,
  timeLook: TimeLook = DEFAULT_TIME_LOOK,
): InfoView | null {
  if (target.kind === "window") return windowInfo(experience, target, timeUtcMs, timeLook);
  if (target.kind === "feature") return featureInfo(experience, target);
  if (target.kind === "object") return objectInfo(experience, target, timeUtcMs);
  return eventInfo(experience, target, timeLook);
}

function windowInfo(
  experience: ExperienceConfig,
  target: InfoTarget,
  timeUtcMs: number | undefined,
  timeLook: TimeLook,
): InfoView | null {
  const window = experience.windows?.find((candidate) => candidate.id === target.id);
  if (window === undefined) return null;
  const rate = timeUtcMs === undefined ? null : rateAt(window, timeUtcMs);
  const source = (timeUtcMs === undefined ? null : provenanceAt(window, timeUtcMs)) ?? experience.eventProvenance;
  const facts: InfoFact[] = [
    { label: "Starts", value: formatTime(window.startUtcMs, timeLook) },
    { label: "Ends", value: formatTime(window.endUtcMs, timeLook) },
  ];
  if (window.peakUtcMs !== undefined) facts.push({ label: "Peak", value: formatTime(window.peakUtcMs, timeLook) });
  if (window.rate !== undefined) {
    facts.push({
      label: "Rate now",
      value: rate === null ? "Not available at this time" : formatWindowRate(rate, window.rate.unit),
    });
  }
  return { target, title: window.label, facts, provenance: source === undefined ? null : provenanceView(source) };
}

function featureInfo(experience: ExperienceConfig, target: InfoTarget): InfoView | null {
  const found = findFeature(experience.bodyFeatures, target.id);
  if (found === null) return null;
  const { set, feature } = found;
  return {
    target,
    title: feature.name,
    subtitle: `${feature.featureType} on ${set.bodyLabel}`,
    description: feature.description,
    ...(feature.details.length === 0 ? {} : { facts: feature.details }),
    provenance: provenanceView(set.provenance, set.knownLimitations),
  };
}

function objectInfo(experience: ExperienceConfig, target: InfoTarget, timeUtcMs?: number): InfoView | null {
  const object = experience.objects.find((candidate) => candidate.id === target.id);
  if (object === undefined) return skyFigureInfo(experience, target);
  const source =
    (timeUtcMs === undefined || object.provenanceSpans === undefined
      ? null
      : spanProvenanceAt(object.provenanceSpans, timeUtcMs)) ?? object.provenance;
  return {
    target,
    title: object.label,
    ...(object.description === undefined ? {} : { description: object.description }),
    ...(object.facts === undefined ? {} : { facts: object.facts }),
    provenance: source === undefined ? null : provenanceView(source, object.knownLimitations),
  };
}

function eventInfo(experience: ExperienceConfig, target: InfoTarget, timeLook: TimeLook): InfoView | null {
  const event = experience.events.find((candidate) => candidate.id === target.id);
  if (event === undefined) return null;
  const source = experience.eventProvenanceById?.[event.id] ?? experience.eventProvenance;
  return {
    target,
    title: event.label,
    subtitle: formatTime(event.timeUtcMs, timeLook),
    provenance: source === undefined ? null : provenanceView(source),
  };
}

/** The card of a selected sky figure: the same card a body has (description, facts, provenance), with the kind as its subtitle. */
function skyFigureInfo(experience: ExperienceConfig, target: InfoTarget): InfoView | null {
  const figure = skyFigureById(experience, target.id);
  if (figure === undefined) return null;
  return {
    target,
    title: figure.label,
    ...(figure.description === undefined ? {} : { description: figure.description }),
    ...(figure.facts === undefined ? {} : { facts: figure.facts }),
    provenance: provenanceView(figure.provenance),
  };
}
