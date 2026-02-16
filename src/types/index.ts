// Types pour l'application de contrôle d'urbanisme

// Rôles utilisateurs
export type UserRole = 'super_admin' | 'admin' | 'chef_service' | 'agent_controle' | 'autorite_locale' | 'consultation';

// Statuts d'infraction - État (En cours et Arrêt)
export type InfractionEtat = 'en_cours' | 'arret';

// Étapes de l'infraction
export type EtapeInfraction = 'constatation' | 'notification' | 'regularisation' | 'demolition' | 'decision_tribunal';

// Statuts d'infraction (legacy - gardé pour compatibilité)
export type InfractionStatus = 'constatee' | 'notifiee' | 'en_cours' | 'regularisee' | 'transmise_justice' | 'cloturee';

// Types d'infractions
export type InfractionType = 
  | 'construction_sans_autorisation'
  | 'non_conformite'
  | 'depassement'
  | 'modification_non_autorisee'
  | 'occupation_illegale'
  | 'violation_reglement'
  | 'autre';

// Priorités
export type Priority = 'critique' | 'haute' | 'normale' | 'basse';

// Bases légales
export type BaseLegale = 'loi_12_90' | 'loi_66_12' | 'texte_administratif' | 'autre';

// Statut de tournée
export type TourneeStatus = 'planifiee' | 'en_cours' | 'terminee' | 'annulee';

// Interface Utilisateur
export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: UserRole;
  telephone?: string;
  commune?: string;
  actif: boolean;
  dateCreation: Date;
  derniereConnexion?: Date;
}

// Interface Coordonnées GPS
export interface Coordinates {
  latitude: number;
  longitude: number;
  altitude?: number;
}

// Structure des Caïdats et Communes
export interface Caidat {
  id: string;
  nom: string;
  type: 'caidat' | 'pashalik';
  communes: string[];
}

// Interface Adresse/Localisation
export interface Location {
  adresse?: string;
  commune: string;
  douar?: string;
  province: string;
  coordinates?: Coordinates;
  parcelle?: string;
  secteur?: string;
}

// Interface Infraction - Nouvelle structure
export interface Infraction {
  id: string;
  
  // 1. Numéro du constat
  numeroConstat: string;
  
  // 2. Date et heure du contrôle
  dateConstat: Date;
  heureConstat: string;
  
  // 3. Commune
  // 4. Douar (optionnel)
  // 5. Autorité locale (relation avec Commune)
  // 6. Agent responsable
  location: Location;
  autoriteLocale: string;
  agentId: string;
  agentNom?: string;
  
  // 7. Nature de l'infraction
  natureInfraction: string;
  
  // 8. Adresse
  adresse: string;
  
  // 9. Base légale
  baseLegale: BaseLegale;
  articleLoi?: string;
  
  // 10. État de l'infraction (En cours et Arrêt)
  etat: InfractionEtat;
  
  // 11. Priorité
  priorite: Priority;
  
  // 12. Étapes de l'infraction
  etape: EtapeInfraction;
  
  // 13. Localisation GPS
  gps: Coordinates;
  
  // 14. Description détaillée
  description: string;
  
  // Type d'infraction (pour classification)
  typeInfraction: InfractionType;
  
  // Contrevenant
  contrevenant: {
    nom: string;
    prenom?: string;
    cin?: string;
    adresse?: string;
    telephone?: string;
    representant?: string;
  };
  
  // Historique
  historique: HistoriqueEntry[];
  
  // Documents et preuves
  documents: Document[];
  photos: Photo[];
  
  // Procédure
  dateNotification?: Date;
  dateRegularisation?: Date;
  dateDemolition?: Date;
  dateDecisionTribunal?: Date;
  decisionAdministrative?: string;
  
  // Métadonnées
  dateCreation: Date;
  dateModification: Date;
  creePar: string;
  modifiePar: string;
}

// Interface entrée historique
export interface HistoriqueEntry {
  id: string;
  date: Date;
  action: string;
  utilisateurId: string;
  utilisateurNom: string;
  commentaire?: string;
  etapePrecedente?: EtapeInfraction;
  etapeNouvelle?: EtapeInfraction;
}

// Interface Document
export interface Document {
  id: string;
  nom: string;
  type: string;
  taille: number;
  url: string;
  dateUpload: Date;
  uploadPar: string;
  categorie: 'pv' | 'document_admin' | 'courrier' | 'decision' | 'autre';
}

// Interface Photo
export interface Photo {
  id: string;
  url: string;
  thumbnailUrl?: string;
  description?: string;
  datePrise: Date;
  prisePar: string;
  coordinates?: Coordinates;
  type: 'avant' | 'apres' | 'pendant' | 'autre';
}

// Interface Tournée de contrôle
export interface Tournee {
  id: string;
  nom: string;
  datePlanifiee: Date;
  dateDebut?: Date;
  dateFin?: Date;
  statut: TourneeStatus;
  
  agentId: string;
  agentNom?: string;
  
  commune: string;
  secteur?: string;
  
  objectifs?: string;
  infractionsConstatees: string[];
  
  creePar: string;
  dateCreation: Date;
}

// Interface Tableau de bord - Statistiques
export interface DashboardStats {
  totalInfractions: number;
  infractionsParEtat: Record<InfractionEtat, number>;
  infractionsParEtape: Record<EtapeInfraction, number>;
  infractionsParType: Record<InfractionType, number>;
  infractionsParCommune: Record<string, number>;
  infractionsParMois: { mois: string; count: number }[];
  tauxRegularisation: number;
  infractionsCritiques: number;
  infractionsEnCours: number;
}

// Interface pour les filtres
export interface InfractionFilters {
  etat?: InfractionEtat;
  etape?: EtapeInfraction;
  type?: InfractionType;
  commune?: string;
  autoriteLocale?: string;
  dateDebut?: Date;
  dateFin?: Date;
  priorite?: Priority;
  agentId?: string;
  searchQuery?: string;
}

// Interface pour le PV
export interface ProcesVerbal {
  id: string;
  infractionId: string;
  numeroPV: string;
  dateRedaction: Date;
  redigePar: string;
  contenu: string;
  signatures?: {
    agent?: string;
    contrevenant?: string;
    temoin?: string;
  };
  documentUrl?: string;
}

// Interface Notification
export interface Notification {
  id: string;
  userId: string;
  titre: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  date: Date;
  lue: boolean;
  lien?: string;
}

// Interface pour les statistiques spatiales
export interface SpatialStats {
  commune: string;
  nombreInfractions: number;
  coordonneesCentrale: Coordinates;
  typesDominants: InfractionType[];
  tauxRegularisation: number;
}

// Permissions par rôle
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin: ['create', 'read', 'update', 'delete', 'validate', 'export', 'manage_users', 'configure', 'all'],
  admin: ['create', 'read', 'update', 'delete', 'validate', 'export', 'manage_users', 'configure'],
  chef_service: ['create', 'read', 'update', 'validate', 'export', 'assign', 'close'],
  agent_controle: ['create', 'read', 'update_own', 'upload', 'field_work'],
  autorite_locale: ['read', 'validate_local', 'export_local'],
  consultation: ['read', 'export_limited']
};

// Labels pour les enums
export const INFRACTION_ETAT_LABELS: Record<InfractionEtat, string> = {
  en_cours: 'En cours',
  arret: 'Arrêt'
};

export const ETAPE_INFRACTION_LABELS: Record<EtapeInfraction, string> = {
  constatation: 'Constatation',
  notification: 'Notification',
  regularisation: 'Régularisation',
  demolition: 'Démolition',
  decision_tribunal: 'Décision du tribunal'
};

export const INFRACTION_STATUS_LABELS: Record<InfractionStatus, string> = {
  constatee: 'Constatée',
  notifiee: 'Notifiée',
  en_cours: 'En cours de traitement',
  regularisee: 'Régularisée',
  transmise_justice: 'Transmise à la justice',
  cloturee: 'Clôturée'
};

export const INFRACTION_TYPE_LABELS: Record<InfractionType, string> = {
  construction_sans_autorisation: 'Construction sans autorisation',
  non_conformite: 'Non-conformité au permis',
  depassement: 'Dépassement des limites',
  modification_non_autorisee: 'Modification non autorisée',
  occupation_illegale: 'Occupation illégale',
  violation_reglement: 'Violation du règlement d\'urbanisme',
  autre: 'Autre'
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  critique: 'Critique',
  haute: 'Haute',
  normale: 'Normale',
  basse: 'Basse'
};

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Administrateur',
  admin: 'Administrateur provincial',
  chef_service: 'Chef du service de contrôle',
  agent_controle: 'Agent de contrôle',
  autorite_locale: 'Autorité locale',
  consultation: 'Consultation / Reporting'
};

export const BASE_LEGALE_LABELS: Record<BaseLegale, string> = {
  loi_12_90: 'Loi 12-90',
  loi_66_12: 'Loi 66-12',
  texte_administratif: 'Texte administratif',
  autre: 'Autre'
};

// Structure des Caïdats et Communes
export const CAIDATS: Caidat[] = [
  {
    id: 'caidat_skhour',
    nom: 'Caïdat Skhour',
    type: 'caidat',
    communes: ['Skhour Rehamna', 'Sidi Ghanem', 'Sidi Mansour']
  },
  {
    id: 'caidat_ouled_tmim',
    nom: 'Caïdat Ouled Tmim',
    type: 'caidat',
    communes: ['Sidi Abdellah', 'Jaafra', 'Skoura El Hadra']
  },
  {
    id: 'caidat_bouchane',
    nom: 'Caïdat Bouchane',
    type: 'caidat',
    communes: ['Bouchane', 'Ait Hamou', 'Ait Taleb', 'Ouled Amer Tizmarine']
  },
  {
    id: 'caidat_lebrikiyine',
    nom: 'Caïdat Lebrikiyine',
    type: 'caidat',
    communes: ['Lebrikiyine', 'Sidi Ali Lbrahla', 'Ouled Hassoun Hamri']
  },
  {
    id: 'caidat_louta',
    nom: 'Caïdat Louta',
    type: 'caidat',
    communes: ['Nzala Laadam']
  },
  {
    id: 'caidat_labhira',
    nom: 'Caïdat Labhira',
    type: 'caidat',
    communes: ['Ouled Imoul', 'Lamhara']
  },
  {
    id: 'caidat_ras_el_ain',
    nom: 'Caïdat Ras El Aïn',
    type: 'caidat',
    communes: ['Ras El Aïn Rehamna', 'Akrama', 'Tlouh', 'Jaadat']
  },
  {
    id: 'caidat_jbilet',
    nom: 'Caïdat Jbilet',
    type: 'caidat',
    communes: ['Jbilet']
  },
  {
    id: 'caidat_sidi_bou_othmane',
    nom: 'Caïdat Sidi Bou Othmane',
    type: 'caidat',
    communes: ['Sidi Bouker', 'Bourous']
  },
  {
    id: 'pashalik_sidi_bou_othmane',
    nom: 'Pashalik Sidi Bou Othmane',
    type: 'pashalik',
    communes: ['Sidi Bou Othmane']
  },
  {
    id: 'pashalik_benguerir',
    nom: 'Pashalik Benguerir',
    type: 'pashalik',
    communes: ['Annexe A1', 'Annexe A2', 'Annexe A3']
  }
];

// Liste de toutes les communes
export const COMMUNES = CAIDATS.flatMap(c => c.communes);

// Fonction pour obtenir l'autorité locale (Caïdat/Pashalik) à partir de la commune
export function getAutoriteLocaleByCommune(commune: string): string | undefined {
  const caidat = CAIDATS.find(c => c.communes.includes(commune));
  return caidat?.nom;
}

// Fonction pour obtenir les communes d'une autorité locale
export function getCommunesByAutoriteLocale(autoriteLocale: string): string[] {
  const caidat = CAIDATS.find(c => c.nom === autoriteLocale);
  return caidat?.communes || [];
}
