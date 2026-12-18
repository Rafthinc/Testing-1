/**
 * Configurare centralizată a cabinetului (strict tipizată în TypeScript).
 */

export interface ISpecialistConfig {
  readonly name: string;
  readonly credentials: string;
  readonly ctaTitle: string;
  readonly ctaBody: string;
  readonly bookingLabel: string;
  readonly bookingUrl: string;
  readonly videoLabel: string;
  readonly videoUrl: string;
}

export interface IAppConfig {
  readonly title: string;
  readonly subtitle: string;
  readonly specialist: ISpecialistConfig;
}

export const AppConfig: IAppConfig = Object.freeze({
  title: '18:15 — Pofta de Dulce',
  subtitle: 'Visual Novel Interactiv • CBT & Nutriție',
  specialist: Object.freeze({
    name: 'Psihoterapeut CBT & Nutriționist',
    credentials: 'Drept de liberă practică • Psihoterapie Cognitiv-Comportamentală & Nutriție',
    ctaTitle: 'Apare acest impuls și la tine imediat ce ajungi acasă?',
    ctaBody:
      'Pofta bruscă de dulce la întoarcerea de la muncă are atât cauze cognitive (stres, nevoia de decompresie, gânduri de permisiune), cât și nutriționale. Putem construi un protocol personalizat pentru rutina ta.',
    bookingLabel: 'Programează o ședință de evaluare',
    bookingUrl: '#contact-cabinet',
    videoLabel: 'Urmărește explicația video',
    videoUrl: '',
  }),
});
