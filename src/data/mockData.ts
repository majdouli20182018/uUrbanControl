import type { 
  User, Infraction, Tournee, DashboardStats, 
  Notification, ProcesVerbal
} from '@/types';
import { CAIDATS, getAutoriteLocaleByCommune } from '@/types';

// Utilisateurs de démo
export const mockUsers: User[] = [
  {
    id: '0',
    nom: 'Super',
    prenom: 'Admin',
    email: 'superadmin@provincex.ma',
    role: 'super_admin',
    telephone: '0600000000',
    actif: true,
    dateCreation: new Date('2023-01-01'),
    derniereConnexion: new Date()
  },
  {
    id: '1',
    nom: 'Alami',
    prenom: 'Mohammed',
    email: 'm.alami@provincex.ma',
    role: 'admin',
    telephone: '0612345678',
    actif: true,
    dateCreation: new Date('2023-01-15'),
    derniereConnexion: new Date()
  },
  {
    id: '2',
    nom: 'Benkirane',
    prenom: 'Karim',
    email: 'k.benkirane@provincex.ma',
    role: 'chef_service',
    telephone: '0623456789',
    actif: true,
    dateCreation: new Date('2023-02-01'),
    derniereConnexion: new Date()
  },
  {
    id: '3',
    nom: 'Chraibi',
    prenom: 'Youssef',
    email: 'y.chraibi@provincex.ma',
    role: 'agent_controle',
    telephone: '0634567890',
    commune: 'Skhour Rehamna',
    actif: true,
    dateCreation: new Date('2023-03-10'),
    derniereConnexion: new Date()
  },
  {
    id: '4',
    nom: 'Daoudi',
    prenom: 'Fatima',
    email: 'f.daoudi@provincex.ma',
    role: 'agent_controle',
    telephone: '0645678901',
    commune: 'Bouchane',
    actif: true,
    dateCreation: new Date('2023-04-05'),
    derniereConnexion: new Date()
  },
  {
    id: '5',
    nom: 'El Fassi',
    prenom: 'Hassan',
    email: 'h.elfassi@skhour.ma',
    role: 'autorite_locale',
    telephone: '0656789012',
    commune: 'Skhour Rehamna',
    actif: true,
    dateCreation: new Date('2023-05-20'),
    derniereConnexion: new Date()
  }
];

// Liste des communes depuis les Caïdats
const COMMUNES = CAIDATS.flatMap(c => c.communes);

// Infractions de démo avec les nouveaux champs
export const mockInfractions: Infraction[] = [
  {
    id: 'inf-001',
    numeroConstat: 'PV-2024-001',
    dateConstat: new Date('2024-01-15'),
    heureConstat: '10:30',
    location: {
      adresse: 'Rue Hassan II, Quartier Centre',
      commune: 'Skhour Rehamna',
      douar: 'Douar Lhamra',
      province: 'Province X',
      parcelle: 'P-12345',
      secteur: 'Centre-ville'
    },
    autoriteLocale: 'Caïdat Skhour',
    agentId: '3',
    agentNom: 'Youssef Chraibi',
    natureInfraction: 'Construction d\'un étage supplémentaire sans autorisation',
    adresse: 'Rue Hassan II, Quartier Centre, Douar Lhamra',
    baseLegale: 'loi_12_90',
    articleLoi: 'Article 5',
    etat: 'en_cours',
    priorite: 'haute',
    etape: 'notification',
    gps: { latitude: 33.5731, longitude: -7.5898 },
    description: 'Le propriétaire a construit un étage supplémentaire sur une villa R+1 sans obtenir de permis de construire. La construction est en béton armé et fait environ 120m².',
    typeInfraction: 'construction_sans_autorisation',
    contrevenant: {
      nom: 'Bennani',
      prenom: 'Ahmed',
      cin: 'AB123456',
      adresse: 'Rue Hassan II, Skhour Rehamna',
      telephone: '0661234567'
    },
    historique: [
      {
        id: 'hist-001',
        date: new Date('2024-01-15'),
        action: 'Constatation de l\'infraction',
        utilisateurId: '3',
        utilisateurNom: 'Youssef Chraibi',
        commentaire: 'Infraction constatée lors de la tournée de contrôle',
        etapePrecedente: undefined,
        etapeNouvelle: 'constatation'
      },
      {
        id: 'hist-002',
        date: new Date('2024-01-20'),
        action: 'Notification envoyée',
        utilisateurId: '2',
        utilisateurNom: 'Karim Benkirane',
        commentaire: 'Mise en demeure envoyée au contrevenant',
        etapePrecedente: 'constatation',
        etapeNouvelle: 'notification'
      }
    ],
    documents: [],
    photos: [
      {
        id: 'photo-001',
        url: '/api/placeholder/400/300',
        description: 'Vue générale de la construction',
        datePrise: new Date('2024-01-15'),
        prisePar: '3',
        type: 'avant'
      }
    ],
    dateNotification: new Date('2024-01-20'),
    dateCreation: new Date('2024-01-15'),
    dateModification: new Date('2024-01-20'),
    creePar: '3',
    modifiePar: '2'
  },
  {
    id: 'inf-002',
    numeroConstat: 'PV-2024-002',
    dateConstat: new Date('2024-01-18'),
    heureConstat: '14:15',
    location: {
      adresse: 'Avenue Mohammed V, Zone Industrielle',
      commune: 'Bouchane',
      province: 'Province X',
      parcelle: 'P-67890',
      secteur: 'Zone industrielle'
    },
    autoriteLocale: 'Caïdat Bouchane',
    agentId: '4',
    agentNom: 'Fatima Daoudi',
    natureInfraction: 'Dépassement de hauteur autorisée',
    adresse: 'Avenue Mohammed V, Zone Industrielle, Bouchane',
    baseLegale: 'loi_66_12',
    articleLoi: 'Article 8',
    etat: 'en_cours',
    priorite: 'normale',
    etape: 'regularisation',
    gps: { latitude: 33.5890, longitude: -7.6100 },
    description: 'Construction d\'un hangar industriel dépassant de 3 mètres la hauteur autorisée dans le permis de construire. Hauteur réelle: 12m, hauteur autorisée: 9m.',
    typeInfraction: 'non_conformite',
    contrevenant: {
      nom: 'Société ABC Industries',
      representant: 'M. Rachid El Amrani',
      adresse: 'Avenue Mohammed V, Bouchane',
      telephone: '0522123456'
    },
    historique: [
      {
        id: 'hist-003',
        date: new Date('2024-01-18'),
        action: 'Constatation de l\'infraction',
        utilisateurId: '4',
        utilisateurNom: 'Fatima Daoudi',
        commentaire: 'Mesures effectuées avec télémètre laser',
        etapeNouvelle: 'constatation'
      },
      {
        id: 'hist-004',
        date: new Date('2024-01-25'),
        action: 'Notification envoyée',
        utilisateurId: '4',
        utilisateurNom: 'Fatima Daoudi',
        commentaire: 'Mise en demeure avec délai de 30 jours',
        etapePrecedente: 'constatation',
        etapeNouvelle: 'notification'
      },
      {
        id: 'hist-005',
        date: new Date('2024-02-15'),
        action: 'Passage à la régularisation',
        utilisateurId: '2',
        utilisateurNom: 'Karim Benkirane',
        commentaire: 'Le contrevenant a déposé une demande de régularisation',
        etapePrecedente: 'notification',
        etapeNouvelle: 'regularisation'
      }
    ],
    documents: [],
    photos: [],
    dateNotification: new Date('2024-01-25'),
    dateCreation: new Date('2024-01-18'),
    dateModification: new Date('2024-02-15'),
    creePar: '4',
    modifiePar: '2'
  },
  {
    id: 'inf-003',
    numeroConstat: 'PV-2024-003',
    dateConstat: new Date('2024-02-05'),
    heureConstat: '09:00',
    location: {
      adresse: 'Rue des Oliviers',
      commune: 'Sidi Ghanem',
      douar: 'Douar Ait Faska',
      province: 'Province X',
      parcelle: 'P-11111',
      secteur: 'Zone résidentielle'
    },
    autoriteLocale: 'Caïdat Skhour',
    agentId: '3',
    agentNom: 'Youssef Chraibi',
    natureInfraction: 'Dépassement des limites de constructibilité',
    adresse: 'Rue des Oliviers, Douar Ait Faska, Sidi Ghanem',
    baseLegale: 'loi_12_90',
    articleLoi: 'Article 12',
    etat: 'arret',
    priorite: 'normale',
    etape: 'demolition',
    gps: { latitude: 33.5650, longitude: -7.5800 },
    description: 'Construction d\'un mur de clôture dépassant sur le domaine public de 1,5 mètre. Le mur empiète sur le trottoir officiel.',
    typeInfraction: 'depassement',
    contrevenant: {
      nom: 'El Idrissi',
      prenom: 'Samira',
      cin: 'CD789012',
      adresse: 'Rue des Oliviers, Sidi Ghanem',
      telephone: '0669876543'
    },
    historique: [
      {
        id: 'hist-006',
        date: new Date('2024-02-05'),
        action: 'Constatation de l\'infraction',
        utilisateurId: '3',
        utilisateurNom: 'Youssef Chraibi',
        commentaire: 'Mesures effectuées avec mètre ruban',
        etapeNouvelle: 'constatation'
      },
      {
        id: 'hist-007',
        date: new Date('2024-02-10'),
        action: 'Notification envoyée',
        utilisateurId: '3',
        utilisateurNom: 'Youssef Chraibi',
        commentaire: 'Mise en demeure pour démolition',
        etapePrecedente: 'constatation',
        etapeNouvelle: 'notification'
      },
      {
        id: 'hist-008',
        date: new Date('2024-02-28'),
        action: 'Démolition effectuée',
        utilisateurId: '3',
        utilisateurNom: 'Youssef Chraibi',
        commentaire: 'Le contrevenant a démoli la partie en infraction',
        etapePrecedente: 'notification',
        etapeNouvelle: 'demolition'
      }
    ],
    documents: [],
    photos: [],
    dateNotification: new Date('2024-02-10'),
    dateDemolition: new Date('2024-02-28'),
    dateCreation: new Date('2024-02-05'),
    dateModification: new Date('2024-02-28'),
    creePar: '3',
    modifiePar: '3'
  },
  {
    id: 'inf-004',
    numeroConstat: 'PV-2024-004',
    dateConstat: new Date('2024-02-20'),
    heureConstat: '11:45',
    location: {
      adresse: 'Boulevard de la Corniche',
      commune: 'Sidi Abdellah',
      province: 'Province X',
      parcelle: 'P-22222',
      secteur: 'Zone touristique'
    },
    autoriteLocale: 'Caïdat Ouled Tmim',
    agentId: '4',
    agentNom: 'Fatima Daoudi',
    natureInfraction: 'Occupation illégale du domaine public maritime',
    adresse: 'Boulevard de la Corniche, Sidi Abdellah',
    baseLegale: 'loi_66_12',
    articleLoi: 'Article 15',
    etat: 'en_cours',
    priorite: 'critique',
    etape: 'decision_tribunal',
    gps: { latitude: 33.5950, longitude: -7.6200 },
    description: 'Installation d\'une terrasse de restaurant dépassant de 8 mètres sur la plage publique sans autorisation. Des transats et parasols sont installés sur le sable.',
    typeInfraction: 'occupation_illegale',
    contrevenant: {
      nom: 'Restaurant La Vague',
      representant: 'M. Pierre Dubois',
      adresse: 'Boulevard de la Corniche, Sidi Abdellah',
      telephone: '0522987654'
    },
    historique: [
      {
        id: 'hist-009',
        date: new Date('2024-02-20'),
        action: 'Constatation de l\'infraction',
        utilisateurId: '4',
        utilisateurNom: 'Fatima Daoudi',
        commentaire: 'Infraction grave - occupation du domaine public',
        etapeNouvelle: 'constatation'
      },
      {
        id: 'hist-010',
        date: new Date('2024-02-22'),
        action: 'Notification envoyée',
        utilisateurId: '4',
        utilisateurNom: 'Fatima Daoudi',
        commentaire: 'Mise en demeure immédiate',
        etapePrecedente: 'constatation',
        etapeNouvelle: 'notification'
      },
      {
        id: 'hist-011',
        date: new Date('2024-03-05'),
        action: 'Transmission au tribunal',
        utilisateurId: '2',
        utilisateurNom: 'Karim Benkirane',
        commentaire: 'Non-régularisation malgré la mise en demeure',
        etapePrecedente: 'notification',
        etapeNouvelle: 'decision_tribunal'
      }
    ],
    documents: [],
    photos: [],
    dateNotification: new Date('2024-02-22'),
    dateDecisionTribunal: new Date('2024-03-05'),
    dateCreation: new Date('2024-02-20'),
    dateModification: new Date('2024-03-05'),
    creePar: '4',
    modifiePar: '2'
  },
  {
    id: 'inf-005',
    numeroConstat: 'PV-2024-005',
    dateConstat: new Date('2024-03-01'),
    heureConstat: '16:20',
    location: {
      adresse: 'Rue Al Farabi',
      commune: 'Jaafra',
      province: 'Province X',
      parcelle: 'P-33333',
      secteur: 'Zone administrative'
    },
    autoriteLocale: 'Caïdat Ouled Tmim',
    agentId: '3',
    agentNom: 'Youssef Chraibi',
    natureInfraction: 'Changement de destination sans autorisation',
    adresse: 'Rue Al Farabi, Jaafra',
    baseLegale: 'loi_12_90',
    articleLoi: 'Article 7',
    etat: 'en_cours',
    priorite: 'haute',
    etape: 'constatation',
    gps: { latitude: 33.5700, longitude: -7.5850 },
    description: 'Transformation d\'un local commercial (boulangerie) en restaurant sans autorisation de changement de destination. Installation d\'une cuisine professionnelle.',
    typeInfraction: 'modification_non_autorisee',
    contrevenant: {
      nom: 'Fassi',
      prenom: 'Omar',
      cin: 'EF345678',
      adresse: 'Rue Al Farabi, Jaafra',
      telephone: '0665554433'
    },
    historique: [
      {
        id: 'hist-012',
        date: new Date('2024-03-01'),
        action: 'Constatation de l\'infraction',
        utilisateurId: '3',
        utilisateurNom: 'Youssef Chraibi',
        commentaire: 'Constat lors de contrôle suite à plainte voisinage',
        etapeNouvelle: 'constatation'
      }
    ],
    documents: [],
    photos: [],
    dateCreation: new Date('2024-03-01'),
    dateModification: new Date('2024-03-01'),
    creePar: '3',
    modifiePar: '3'
  },
  {
    id: 'inf-006',
    numeroConstat: 'PV-2024-006',
    dateConstat: new Date('2024-03-10'),
    heureConstat: '08:30',
    location: {
      adresse: 'Avenue des FAR',
      commune: 'Lebrikiyine',
      douar: 'Douar Sidi Lahcen',
      province: 'Province X',
      parcelle: 'P-44444',
      secteur: 'Zone résidentielle'
    },
    autoriteLocale: 'Caïdat Lebrikiyine',
    agentId: '4',
    agentNom: 'Fatima Daoudi',
    natureInfraction: 'Non-respect du COS (Coefficient d\'Occupation des Sols)',
    adresse: 'Avenue des FAR, Douar Sidi Lahcen, Lebrikiyine',
    baseLegale: 'loi_12_90',
    articleLoi: 'Article 9',
    etat: 'arret',
    priorite: 'normale',
    etape: 'regularisation',
    gps: { latitude: 33.5850, longitude: -7.6000 },
    description: 'Construction d\'une villa avec emprise au sol de 65% alors que le COS maximum autorisé est de 40%. Le jardin a été réduit au maximum.',
    typeInfraction: 'violation_reglement',
    contrevenant: {
      nom: 'Mansouri',
      prenom: 'Laila',
      cin: 'GH901234',
      adresse: 'Avenue des FAR, Lebrikiyine',
      telephone: '0667778899'
    },
    historique: [
      {
        id: 'hist-013',
        date: new Date('2024-03-10'),
        action: 'Constatation de l\'infraction',
        utilisateurId: '4',
        utilisateurNom: 'Fatima Daoudi',
        commentaire: 'Mesures du terrain effectuées',
        etapeNouvelle: 'constatation'
      },
      {
        id: 'hist-014',
        date: new Date('2024-03-15'),
        action: 'Notification envoyée',
        utilisateurId: '4',
        utilisateurNom: 'Fatima Daoudi',
        commentaire: 'Mise en demeure avec obligation de régulariser',
        etapePrecedente: 'constatation',
        etapeNouvelle: 'notification'
      },
      {
        id: 'hist-015',
        date: new Date('2024-04-01'),
        action: 'Régularisation en cours',
        utilisateurId: '2',
        utilisateurNom: 'Karim Benkirane',
        commentaire: 'Le contrevenant a déposé un dossier de régularisation',
        etapePrecedente: 'notification',
        etapeNouvelle: 'regularisation'
      }
    ],
    documents: [],
    photos: [],
    dateNotification: new Date('2024-03-15'),
    decisionAdministrative: 'Dossier de régularisation en cours d\'instruction n°2024-045',
    dateCreation: new Date('2024-03-10'),
    dateModification: new Date('2024-04-01'),
    creePar: '4',
    modifiePar: '2'
  }
];

// Tournées de démo
export const mockTournees: Tournee[] = [
  {
    id: 'tour-001',
    nom: 'Tournée de contrôle - Skhour Rehamna',
    datePlanifiee: new Date('2024-06-15'),
    statut: 'planifiee',
    agentId: '3',
    agentNom: 'Youssef Chraibi',
    commune: 'Skhour Rehamna',
    secteur: 'Centre-ville et périphérie',
    objectifs: 'Contrôle des constructions en cours et vérification des autorisations',
    infractionsConstatees: [],
    creePar: '2',
    dateCreation: new Date('2024-06-01')
  },
  {
    id: 'tour-002',
    nom: 'Tournée de contrôle - Zone industrielle Bouchane',
    datePlanifiee: new Date('2024-06-10'),
    dateDebut: new Date('2024-06-10'),
    dateFin: new Date('2024-06-10'),
    statut: 'terminee',
    agentId: '4',
    agentNom: 'Fatima Daoudi',
    commune: 'Bouchane',
    secteur: 'Zone industrielle',
    objectifs: 'Contrôle des installations industrielles et conformité environnementale',
    infractionsConstatees: ['inf-002'],
    creePar: '2',
    dateCreation: new Date('2024-06-05')
  },
  {
    id: 'tour-003',
    nom: 'Tournée littorale - Sidi Abdellah',
    datePlanifiee: new Date('2024-06-20'),
    statut: 'planifiee',
    agentId: '3',
    agentNom: 'Youssef Chraibi',
    commune: 'Sidi Abdellah',
    secteur: 'Zone côtière',
    objectifs: 'Contrôle des occupations du domaine public maritime',
    infractionsConstatees: [],
    creePar: '2',
    dateCreation: new Date('2024-06-08')
  }
];

// Statistiques de démo
export const mockDashboardStats: DashboardStats = {
  totalInfractions: 156,
  infractionsParEtat: {
    en_cours: 98,
    arret: 58
  },
  infractionsParEtape: {
    constatation: 45,
    notification: 52,
    regularisation: 32,
    demolition: 15,
    decision_tribunal: 12
  },
  infractionsParType: {
    construction_sans_autorisation: 52,
    non_conformite: 38,
    depassement: 28,
    modification_non_autorisee: 15,
    occupation_illegale: 12,
    violation_reglement: 8,
    autre: 3
  },
  infractionsParCommune: {
    'Skhour Rehamna': 28,
    'Sidi Ghanem': 18,
    'Bouchane': 35,
    'Lebrikiyine': 22,
    'Sidi Abdellah': 15,
    'Jaafra': 12,
    'Sidi Bou Othmane': 26
  },
  infractionsParMois: [
    { mois: 'Jan 2024', count: 18 },
    { mois: 'Fév 2024', count: 22 },
    { mois: 'Mar 2024', count: 28 },
    { mois: 'Avr 2024', count: 24 },
    { mois: 'Mai 2024', count: 31 },
    { mois: 'Juin 2024', count: 33 }
  ],
  tauxRegularisation: 24.4,
  infractionsCritiques: 12,
  infractionsEnCours: 98
};

// Notifications de démo
export const mockNotifications: Notification[] = [
  {
    id: 'notif-001',
    userId: '3',
    titre: 'Nouvelle infraction assignée',
    message: 'Une nouvelle infraction vous a été assignée pour contrôle: PV-2024-005',
    type: 'info',
    date: new Date('2024-03-01'),
    lue: false,
    lien: '/infractions/inf-005'
  },
  {
    id: 'notif-002',
    userId: '2',
    titre: 'Délai de régularisation dépassé',
    message: 'L\'infraction PV-2024-002 a dépassé le délai de régularisation',
    type: 'warning',
    date: new Date('2024-02-25'),
    lue: true,
    lien: '/infractions/inf-002'
  },
  {
    id: 'notif-003',
    userId: '3',
    titre: 'Tournée planifiée',
    message: 'Vous avez une tournée planifiée le 15/06/2024',
    type: 'info',
    date: new Date('2024-06-01'),
    lue: false,
    lien: '/tournees/tour-001'
  }
];

// Procès-verbaux de démo
export const mockPVs: ProcesVerbal[] = [
  {
    id: 'pv-001',
    infractionId: 'inf-001',
    numeroPV: 'PV-2024-001',
    dateRedaction: new Date('2024-01-15'),
    redigePar: '3',
    contenu: `PROCÈS-VERBAL DE CONSTAT N° PV-2024-001

Nous soussigné, Youssef Chraibi, agent assermenté de contrôle de l'urbanisme,

Constatons ce jour, le 15 janvier 2024, à 10h30, au lieu-dit Rue Hassan II, Quartier Centre, Douar Lhamra, Skhour Rehamna,

Ce qui suit:

Une construction non autorisée consistant en un étage supplémentaire sur une villa existante R+1, élevant ainsi la construction à R+2 sans autorisation de construire.

Cette construction est réalisée en béton armé et couvre une surface d'environ 120m².

Cette infraction est constatée en violation de l'article 5 de la Loi 12-90 relative à l'urbanisme.

Autorité locale: Caïdat Skhour

Coordonnées GPS: 33.5731, -7.5898

Le contrevenant a été informé de ses droits et obligations.

Fait à Skhour Rehamna, le 15 janvier 2024

Signature de l'agent`,
    signatures: {
      agent: 'sign-youssef-001'
    }
  }
];

// Réexport des constantes depuis types
export { CAIDATS, getAutoriteLocaleByCommune, COMMUNES };
