/**
 * @fileoverview Configurare centralizată pentru integrarea pe website-ul cabinetului.
 * Modifică valorile de mai jos cu datele tale reale (nume, link programare, video explicativ).
 */

export const AppConfig = Object.freeze({
  appTitle: 'Ora 22:15 — Simulator CBT & Nutriție',
  appSubtitle: 'Protocol interactiv pentru mâncatul de seară',
  specialist: Object.freeze({
    name: 'Adrian-Francois Roșu',
    credentials: 'Psihoterapeut Cognitiv-Comportamental • Nutriționist (Master UMFCD București) • Online',
    ctaHeadline: 'Te regăsești în acest tipar de seară?',
    ctaDescription:
      'Mâncatul de seară nu este o lipsă de voință, ci un mecanism care poate fi schimbat pas cu pas prin psihoterapie cognitiv-comportamentală și nutriție. Putem lucra aplicat pe situația ta într-o discuție inițială online.',
    bookingLabel: 'Programează discuția inițială online →',
    bookingUrl: '../../#contact',
    videoLabel: 'Vezi explicația video a protocolului',
    videoUrl: '',
  }),
});
