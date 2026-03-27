import type { ProspectStatus, CrmGap } from './types/database'

export const STATUS_LABELS: Record<ProspectStatus, string> = {
  a_contacter:   'À contacter',
  relance_j5:    'Relance J+5',
  relance_j12:   'Relance J+12',
  relance_j21:   'Relance J+21',
  relance_j35:   'Relance J+35',
  relance_j60:   'Relance J+60',
  client:        'Client',
  refus:         'Refus',
  sans_besoin:   'Sans besoin',
}

export const STATUS_COLORS: Record<ProspectStatus, string> = {
  a_contacter:   'bg-blue-100 text-blue-800',
  relance_j5:    'bg-yellow-100 text-yellow-800',
  relance_j12:   'bg-orange-100 text-orange-800',
  relance_j21:   'bg-orange-100 text-orange-800',
  relance_j35:   'bg-red-100 text-red-800',
  relance_j60:   'bg-red-200 text-red-900',
  client:        'bg-green-100 text-green-800',
  refus:         'bg-gray-100 text-gray-600',
  sans_besoin:   'bg-gray-100 text-gray-500',
}

export const STATUS_ORDER: ProspectStatus[] = [
  'a_contacter',
  'relance_j5',
  'relance_j12',
  'relance_j21',
  'relance_j35',
  'relance_j60',
  'client',
  'refus',
  'sans_besoin',
]

// Days to add when transitioning to a status
export const STATUS_DELAY_DAYS: Partial<Record<ProspectStatus, number>> = {
  relance_j5:  5,
  relance_j12: 12,
  relance_j21: 21,
  relance_j35: 35,
  relance_j60: 60,
}

export const GAP_LABELS: Record<CrmGap, string> = {
  pas_de_welcome_flow:           'Pas de welcome flow',
  pas_de_formulaire_inscription: 'Pas de formulaire d\'inscription',
  pas_de_flow_abandon_panier:    'Pas de flow abandon panier',
  pas_de_flow_post_achat:        'Pas de flow post-achat',
  pas_de_segmentation:           'Pas de segmentation',
  taux_ouverture_faibles:        'Taux d\'ouverture faibles',
}

export const ALL_GAPS: CrmGap[] = [
  'pas_de_welcome_flow',
  'pas_de_formulaire_inscription',
  'pas_de_flow_abandon_panier',
  'pas_de_flow_post_achat',
  'pas_de_segmentation',
  'taux_ouverture_faibles',
]
