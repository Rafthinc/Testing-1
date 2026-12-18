/**
 * @fileoverview Configurare centralizată pentru integrarea pe website-ul cabinetului.
 * Modifică valorile de mai jos cu datele tale reale (nume, link programare, video explicativ).
 */

export const AppConfig = Object.freeze({
  appTitle: 'Ora 22:15 — Simulator CBT & Nutriție',
  appSubtitle: 'Protocol interactiv pentru mâncatul de seară',
  specialist: Object.freeze({
    name: 'Psihoterapeut CBT & Nutriționist',
    credentials: 'Drept de liberă practică • Psihoterapie Cognitiv-Comportamentală & Nutriție',
    ctaHeadline: 'Te regăsești în acest tipar de seară?',
    ctaDescription:
      'Mâncatul de seară nu este o lipsă de voință, ci un mecanism care poate fi restructurat pas cu pas prin CBT și echilibru nutrițional. Putem lucra aplicat pe situația ta într-o ședință de evaluare.',
    bookingLabel: 'Programează o ședință de evaluare',
    bookingUrl: '#contact-cabinet', // Înlocuiește cu linkul tău real (ex. Calendly / pagina de contact / WhatsApp)
    videoLabel: 'Vezi explicația video a protocolului',
    videoUrl: '', // Opțional: pune linkul tău YouTube/Vimeo pentru a afișa butonul video
  }),
});
