/**
 * Motor de analiză clinică: calculează frecvența, intensitatea medie, variația (min/max)
 * și generează un insight empiric care contrazice gândirea „simt asta TOT TIMPUL”.
 */

import { EMOTION_MAP } from '../data/ClinicalCatalog.js';
import { EmotionId } from '../enums/AppEnums.js';
import { IEmotionFrequencyStat, IJournalAnalytics, IThoughtEntryDTO } from '../interfaces/AppTypes.js';

export class AnalyticsService {
  public compute(entries: readonly IThoughtEntryDTO[]): IJournalAnalytics {
    if (entries.length === 0) {
      return {
        totalEntries: 0,
        minIntensity: 0,
        maxIntensity: 0,
        averageIntensity: 0,
        positiveMomentsCount: 0,
        frequencyStats: [],
        clinicalInsight:
          'Adaugă cel puțin 2–3 înregistrări pe parcursul săptămânii pentru a observa cum fluctuează intensitatea emoțiilor și ce teme se repetă.',
      };
    }

    let minIntensity = 10;
    let maxIntensity = 1;
    let sumIntensity = 0;
    let positiveMomentsCount = 0;

    const buckets = new Map<EmotionId, { count: number; intensitySum: number }>();

    for (const entry of entries) {
      if (entry.intensity < minIntensity) minIntensity = entry.intensity;
      if (entry.intensity > maxIntensity) maxIntensity = entry.intensity;
      sumIntensity += entry.intensity;

      const def = EMOTION_MAP.get(entry.emotionId);
      if (def?.isPositive) {
        positiveMomentsCount += 1;
      }

      const current = buckets.get(entry.emotionId) ?? { count: 0, intensitySum: 0 };
      current.count += 1;
      current.intensitySum += entry.intensity;
      buckets.set(entry.emotionId, current);
    }

    const frequencyStats: IEmotionFrequencyStat[] = Array.from(buckets.entries())
      .map(([emotionId, data]) => {
        const def = EMOTION_MAP.get(emotionId);
        return {
          emotionId,
          label: def?.shortLabel ?? emotionId,
          color: def?.color ?? '#0f766e',
          count: data.count,
          averageIntensity: Number((data.intensitySum / data.count).toFixed(1)),
          percentageOfTotal: Math.round((data.count / entries.length) * 100),
        };
      })
      .sort((a, b) => b.count - a.count || b.averageIntensity - a.averageIntensity);

    const averageIntensity = Number((sumIntensity / entries.length).toFixed(1));
    const clinicalInsight = this.buildClinicalInsight({
      total: entries.length,
      minIntensity,
      maxIntensity,
      positiveMomentsCount,
      topEmotion: frequencyStats[0],
    });

    return {
      totalEntries: entries.length,
      minIntensity,
      maxIntensity,
      averageIntensity,
      positiveMomentsCount,
      frequencyStats,
      clinicalInsight,
    };
  }

  private buildClinicalInsight(params: {
    total: number;
    minIntensity: number;
    maxIntensity: number;
    positiveMomentsCount: number;
    topEmotion?: IEmotionFrequencyStat;
  }): string {
    const { total, minIntensity, maxIntensity, positiveMomentsCount, topEmotion } = params;
    const parts: string[] = [];

    if (total >= 2 && maxIntensity - minIntensity >= 2) {
      parts.push(
        `Intensitatea a variat între ${minIntensity}/10 și ${maxIntensity}/10 — dovadă concretă că emoțiile neplăcute nu rămân constante la maximum.`
      );
    }

    if (positiveMomentsCount > 0) {
      const label = positiveMomentsCount === 1 ? '1 moment' : `${positiveMomentsCount} momente`;
      parts.push(
        `Ai notat și ${label} de Liniște / Bucurie (${Math.round((positiveMomentsCount / total) * 100)}% din înregistrări) — semn că există resurse și perioade de respiro chiar și în săptămânile grele.`
      );
    }

    if (topEmotion && total >= 3) {
      parts.push(
        `Tema cea mai frecventă din jurnal este ${topEmotion.label} (${topEmotion.count} ori, medie ${topEmotion.averageIntensity}/10).`
      );
    }

    if (parts.length === 0) {
      return 'Continuă să notezi atât momentele dificile, cât și momentele scurte de liniște sau bucurie — în 3–5 zile graficul va arăta tiparele reale.';
    }

    return parts.join(' ');
  }
}
