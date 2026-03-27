import type { CrmGap } from './types/database'
import { GAP_LABELS } from './constants'

interface EmailContext {
  brand: string
  contact: string
  gap: CrmGap
}

interface EmailVariant {
  subject: string
  body: string
}

// Reference brands and results used across variants
const REF_BRANDS = ['Jacquemus', 'Sézane', 'Isabel Marant', 'Rouje', 'Balzac Paris', 'A.P.C.', 'Ami Paris']
const RESULT_PHRASES = [
  '+200K€ générés en 90 jours via Klaviyo',
  '+35% de CA e-commerce en 6 mois grâce aux flows automatisés',
  '+28% de taux d\'ouverture sur les campagnes hebdo',
  '+40K€ récupérés en 3 mois via le flow abandon panier',
  'X3 sur le revenu email en moins d\'un an',
]

function getRefs(seed: number): [string, string] {
  return [REF_BRANDS[seed % REF_BRANDS.length], REF_BRANDS[(seed + 2) % REF_BRANDS.length]]
}

function getResult(seed: number): string {
  return RESULT_PHRASES[seed % RESULT_PHRASES.length]
}

const GAP_OPPORTUNITY: Record<CrmGap, string> = {
  pas_de_welcome_flow:
    "l'absence d'un welcome flow — c'est souvent 15 à 20% du CA email qui part en fumée dès le premier contact.",
  pas_de_formulaire_inscription:
    "l'absence de formulaire d'inscription visible sur votre site, ce qui limite considérablement la croissance de votre liste.",
  pas_de_flow_abandon_panier:
    "l'absence de flow abandon panier, qui représente en général 10 à 15% de CA récupérable directement.",
  pas_de_flow_post_achat:
    "l'absence de séquence post-achat, une opportunité manquée pour fidéliser et générer du ré-achat.",
  pas_de_segmentation:
    "l'absence de segmentation avancée, ce qui dilue la pertinence de vos campagnes et fait baisser la délivrabilité.",
  taux_ouverture_faibles:
    "des taux d'ouverture en dessous des standards du secteur — un signal que la stratégie d'objet et de segmentation peut être optimisée.",
}

export function generateEmailVariants(ctx: EmailContext): EmailVariant[] {
  const { brand, contact, gap } = ctx
  const opp = GAP_OPPORTUNITY[gap]
  const gapLabel = GAP_LABELS[gap].toLowerCase()

  return [
    // Variant 1 — Direct / résultat
    {
      subject: `${brand} × Klaviyo — une opportunité concrète`,
      body: `Bonjour ${contact},

En parcourant la présence digitale de ${brand}, j'ai noté ${opp}

Je suis expert Klaviyo freelance, profil hybride créa + stratégie e-commerce. J'ai récemment accompagné ${getRefs(1)[0]} et ${getRefs(1)[1]} sur leur stratégie email, avec à la clé ${getResult(1)}.

Mon approche : auditer, déployer les flows prioritaires et piloter votre compte en totale autonomie — sans mobiliser vos équipes.

Seriez-vous disponible pour un échange de 20 minutes cette semaine ou la suivante ?

Bien à vous,`,
    },

    // Variant 2 — Storytelling / récit
    {
      subject: `Une question sur votre stratégie email, ${brand}`,
      body: `Bonjour ${contact},

Il y a quelques mois, une marque de mode que j'accompagnais faisait face exactement à la même situation : ${gapLabel}.

En 60 jours, après restructuration complète des flows Klaviyo, elle atteignait ${getResult(2)}.

Chez ${brand}, j'ai identifié le même levier inexploité. Mon profil est un peu particulier : je combine expertise technique Klaviyo et sensibilité créative mode — ce qui me permet de livrer des emails qui convertissent et qui sont cohérents avec votre univers de marque.

Des références comme ${getRefs(2)[0]} ou ${getRefs(2)[1]} peuvent témoigner de cette approche.

Si vous avez 20 minutes à m'accorder, je vous montre ce que cela pourrait donner concrètement pour ${brand}.

Cordialement,`,
    },

    // Variant 3 — Question ouverte
    {
      subject: `${brand} — question sur votre canal email`,
      body: `Bonjour ${contact},

Votre canal email génère-t-il aujourd'hui plus de 25 à 30% de votre CA e-commerce ?

C'est le seuil que l'on observe chez les marques de mode qui ont optimisé leur setup Klaviyo. J'ai accompagné ${getRefs(3)[0]} et ${getRefs(3)[1]} dans cette direction, avec des résultats concrets : ${getResult(3)}.

En analysant ${brand}, j'ai identifié un point précis qui bridait la performance : ${opp}

Je propose un audit express offert pour vous montrer le potentiel. Tout le déploiement peut ensuite être piloté en autonomie complète de ma part.

Seriez-vous ouvert à un appel découverte ?

Bien à vous,`,
    },

    // Variant 4 — Social proof first
    {
      subject: `Ce que ${getRefs(4)[0]} m'a dit après 3 mois de Klaviyo`,
      body: `Bonjour ${contact},

Quand j'ai commencé à travailler avec ${getRefs(4)[0]}, leur setup Klaviyo ressemblait à ce que j'observe chez ${brand} : ${gapLabel}.

Résultat après restructuration : ${getResult(4)}.

Ce qui a changé la donne ? Une approche hybride — part créative forte pour que les emails soient vraiment dans l'ADN de la marque, et part stratégique e-commerce pour que chaque automation ait un impact mesurable sur le CA.

J'ai identifié chez ${brand} exactement le même point de départ. Je serais ravi de vous en parler en 20 minutes.

Cordialement,`,
    },

    // Variant 5 — Soft & curiosité
    {
      subject: `Klaviyo + ${brand} — une piste à explorer ?`,
      body: `Bonjour ${contact},

Je ne vais pas vous envoyer une longue présentation — juste une observation rapide.

En regardant le site de ${brand}, j'ai remarqué ${opp}

Ce n'est pas un jugement — c'est souvent une question de priorités. Mais c'est précisément là où j'interviens : des marques comme ${getRefs(5)[0]} ou ${getRefs(5)[1]} ont confié leur compte Klaviyo à mon expertise, avec à la clé ${getResult(5)}.

Mon rôle : piloter l'intégralité du canal email en autonomie. Vous n'avez pas à gérer ça.

Si le sujet vous parle, un échange rapide ?

Bien à vous,`,
    },

    // Variant 6 — Premium / ton élevé
    {
      subject: `Votre potentiel email chez ${brand}`,
      body: `Bonjour ${contact},

Le canal email est souvent le levier le plus sous-estimé chez les marques de mode. Pourtant, pour des maisons comme ${getRefs(6)[0]} ou ${getRefs(6)[1]}, il représente aujourd'hui plus de 30% du CA digital.

La différence ? Un setup Klaviyo structuré et une stratégie cohérente avec l'univers de marque.

Chez ${brand}, j'ai identifié une opportunité précise : ${opp}

Mon profil — hybride entre expertise Klaviyo technique et sensibilité créative mode — me permet de prendre en charge votre compte de A à Z, en totale autonomie. ${getResult(6)} chez mes clients récents.

Je serais heureux de vous présenter une approche personnalisée pour ${brand} lors d'un échange de 20 minutes.

Dans l'attente de votre retour,`,
    },
  ]
}
