export type ProspectStatus =
  | 'a_contacter'
  | 'relance_j5'
  | 'relance_j12'
  | 'relance_j21'
  | 'relance_j35'
  | 'relance_j60'
  | 'client'
  | 'refus'
  | 'sans_besoin'

export type CrmGap =
  | 'pas_de_welcome_flow'
  | 'pas_de_formulaire_inscription'
  | 'pas_de_flow_abandon_panier'
  | 'pas_de_flow_post_achat'
  | 'pas_de_segmentation'
  | 'taux_ouverture_faibles'

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          plan: 'free' | 'pro' | 'agency'
          created_at: string
        }
        Insert: {
          id: string
          email: string
          plan?: 'free' | 'pro' | 'agency'
          created_at?: string
        }
        Update: {
          email?: string
          plan?: 'free' | 'pro' | 'agency'
        }
      }
      prospects: {
        Row: {
          id: string
          user_id: string
          brand: string
          contact_name: string | null
          email: string | null
          website: string | null
          linkedin_url: string | null
          gap: CrmGap | null
          status: ProspectStatus
          notes: string | null
          last_contact_date: string | null
          next_followup_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          brand: string
          contact_name?: string | null
          email?: string | null
          website?: string | null
          linkedin_url?: string | null
          gap?: CrmGap | null
          status?: ProspectStatus
          notes?: string | null
          last_contact_date?: string | null
          next_followup_date?: string | null
        }
        Update: {
          brand?: string
          contact_name?: string | null
          email?: string | null
          website?: string | null
          linkedin_url?: string | null
          gap?: CrmGap | null
          status?: ProspectStatus
          notes?: string | null
          last_contact_date?: string | null
          next_followup_date?: string | null
        }
      }
      email_variants: {
        Row: {
          id: string
          user_id: string
          prospect_id: string | null
          variant_number: number
          brand: string
          contact_name: string | null
          gap: CrmGap | null
          content: string
          subject: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          prospect_id?: string | null
          variant_number: number
          brand: string
          contact_name?: string | null
          gap?: CrmGap | null
          content: string
          subject?: string | null
        }
        Update: {
          content?: string
          subject?: string | null
        }
      }
      kpis: {
        Row: {
          id: string
          user_id: string
          month: string
          emails_sent: number
          open_rate: number | null
          reply_rate: number | null
          conversion_rate: number | null
          revenue_pipeline: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          month: string
          emails_sent?: number
          open_rate?: number | null
          reply_rate?: number | null
          conversion_rate?: number | null
          revenue_pipeline?: number
        }
        Update: {
          emails_sent?: number
          open_rate?: number | null
          reply_rate?: number | null
          conversion_rate?: number | null
          revenue_pipeline?: number
        }
      }
    }
    Views: {
      prospects_due_today: {
        Row: {
          id: string
          user_id: string
          brand: string
          contact_name: string | null
          email: string | null
          gap: CrmGap | null
          status: ProspectStatus
          notes: string | null
          last_contact_date: string | null
          next_followup_date: string | null
          created_at: string
          updated_at: string
        }
      }
    }
    Functions: {
      compute_next_followup: {
        Args: { p_status: ProspectStatus; p_base_date?: string }
        Returns: string
      }
    }
    Enums: {
      prospect_status: ProspectStatus
      crm_gap: CrmGap
    }
  }
}
