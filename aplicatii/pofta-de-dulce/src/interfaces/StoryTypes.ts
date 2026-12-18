/**
 * Interfețe TypeScript pentru contractele de domeniu (echivalent C# `interface` + DTOs).
 */

import { EndingId, SceneId, SpeakerId } from '../enums/StoryEnums.js';

export interface IMeterDelta {
  readonly craving?: number;
  readonly clarity?: number;
  readonly calm?: number;
}

export interface IChoice {
  readonly id: string;
  readonly text: string;
  readonly nextBeatId: string;
  readonly cbtLabel?: string;
  readonly delta?: IMeterDelta;
  readonly thoughtRecordEntry?: IThoughtReframe;
}

export interface IThoughtReframe {
  readonly automaticThought: string;
  readonly distortion: string;
  readonly balancedThought: string;
}

export interface IEndingInfo {
  readonly id: EndingId;
  readonly badge: string;
  readonly title: string;
  readonly summary: string;
  readonly takeaway: string;
  readonly tone: 'positive' | 'growth' | 'insight';
}

export interface IStoryBeatDTO {
  readonly id: string;
  readonly chapter: string;
  readonly time: string;
  readonly scene: SceneId;
  readonly speaker: SpeakerId;
  readonly text: string;
  readonly thoughtBubble?: string;
  readonly nextBeatId?: string;
  readonly choices?: readonly IChoice[];
  readonly ending?: IEndingInfo;
}

export interface IDecisionLogItem {
  readonly chapter: string;
  readonly text: string;
  readonly cbtLabel: string;
}

export interface IStoryEventMap {
  'story:started': IEngineSnapshot;
  'story:beatChanged': IEngineSnapshot;
  'story:ended': ISimulationReport;
  'pwa:installable': boolean;
  'pwa:installed': void;
  'pwa:connectivity': boolean;
}

export interface IMetricsSnapshot {
  readonly craving: number;
  readonly clarity: number;
  readonly calm: number;
}

export interface IEngineSnapshot {
  readonly beat: IStoryBeatDTO;
  readonly metrics: IMetricsSnapshot;
  readonly canStepBack: boolean;
  readonly stepNumber: number;
  readonly reframesCount: number;
}

export interface ISimulationReport {
  readonly ending: IEndingInfo;
  readonly metrics: IMetricsSnapshot;
  readonly decisions: readonly IDecisionLogItem[];
  readonly reframes: readonly IThoughtReframe[];
}
