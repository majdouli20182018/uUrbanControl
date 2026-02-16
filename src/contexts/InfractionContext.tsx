import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type { 
  Infraction, InfractionFilters, 
  Tournee, DashboardStats, Notification, ProcesVerbal,
  EtapeInfraction
} from '@/types';
import { 
  mockInfractions, mockTournees, mockDashboardStats, 
  mockNotifications, mockPVs, mockUsers 
} from '@/data/mockData';
import { useAuth } from './AuthContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface InfractionContextType {
  // Infractions
  infractions: Infraction[];
  getInfractionById: (id: string) => Infraction | undefined;
  createInfraction: (data: Partial<Infraction>) => Promise<Infraction>;
  updateInfraction: (id: string, data: Partial<Infraction>) => Promise<Infraction>;
  deleteInfraction: (id: string) => Promise<boolean>;
  changeInfractionEtape: (id: string, newEtape: EtapeInfraction, commentaire?: string) => Promise<boolean>;
  filterInfractions: (filters: InfractionFilters) => Infraction[];
  
  // Tournées
  tournees: Tournee[];
  getTourneeById: (id: string) => Tournee | undefined;
  createTournee: (data: Partial<Tournee>) => Promise<Tournee>;
  updateTournee: (id: string, data: Partial<Tournee>) => Promise<Tournee>;
  deleteTournee: (id: string) => Promise<boolean>;
  
  // Statistiques
  stats: DashboardStats;
  
  // Notifications
  notifications: Notification[];
  markNotificationAsRead: (id: string) => void;
  unreadCount: number;
  
  // PVs
  getPVByInfractionId: (infractionId: string) => ProcesVerbal | undefined;
  generatePV: (infractionId: string) => Promise<ProcesVerbal>;
  
  // Utilitaires
  generateNumeroConstat: () => string;
  getStatsByCommune: () => { commune: string; count: number; regularisees: number }[];
  getRecentInfractions: (limit: number) => Infraction[];
  getInfractionsByAgent: (agentId: string) => Infraction[];
}

const InfractionContext = createContext<InfractionContextType | undefined>(undefined);

export function InfractionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  const [infractions, setInfractions] = useState<Infraction[]>(mockInfractions);
  const [tournees, setTournees] = useState<Tournee[]>(mockTournees);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [pvs, setPvs] = useState<ProcesVerbal[]>(mockPVs);
  const [stats, setStats] = useState<DashboardStats>(mockDashboardStats);

  // Générer un numéro de constat unique
  const generateNumeroConstat = useCallback((): string => {
    const year = new Date().getFullYear();
    const count = infractions.filter(i => 
      i.dateCreation.getFullYear() === year
    ).length + 1;
    return `PV-${year}-${String(count).padStart(3, '0')}`;
  }, [infractions]);

  // Récupérer une infraction par ID
  const getInfractionById = useCallback((id: string): Infraction | undefined => {
    return infractions.find(i => i.id === id);
  }, [infractions]);

  // Créer une nouvelle infraction
  const createInfraction = useCallback(async (data: Partial<Infraction>): Promise<Infraction> => {
    if (!user) throw new Error('Utilisateur non authentifié');
    
    const newInfraction: Infraction = {
      id: `inf-${Date.now()}`,
      numeroConstat: generateNumeroConstat(),
      dateConstat: new Date(),
      heureConstat: format(new Date(), 'HH:mm'),
      location: data.location || { commune: '', province: 'Province X' },
      autoriteLocale: data.autoriteLocale || '',
      agentId: user.id,
      agentNom: `${user.prenom} ${user.nom}`,
      natureInfraction: data.natureInfraction || '',
      adresse: data.adresse || '',
      baseLegale: data.baseLegale || 'loi_12_90',
      articleLoi: data.articleLoi || '',
      etat: 'en_cours',
      priorite: data.priorite || 'normale',
      etape: 'constatation',
      gps: data.gps || { latitude: 0, longitude: 0 },
      description: data.description || '',
      typeInfraction: data.typeInfraction || 'autre',
      contrevenant: data.contrevenant || { nom: '' },
      historique: [{
        id: `hist-${Date.now()}`,
        date: new Date(),
        action: 'Constatation de l\'infraction',
        utilisateurId: user.id,
        utilisateurNom: `${user.prenom} ${user.nom}`,
        commentaire: 'Infraction créée dans le système',
        etapeNouvelle: 'constatation'
      }],
      documents: [],
      photos: [],
      dateCreation: new Date(),
      dateModification: new Date(),
      creePar: user.id,
      modifiePar: user.id,
      ...data
    };
    
    setInfractions(prev => [newInfraction, ...prev]);
    
    // Mettre à jour les statistiques
    setStats(prev => ({
      ...prev,
      totalInfractions: prev.totalInfractions + 1,
      infractionsParEtape: {
        ...prev.infractionsParEtape,
        constatation: prev.infractionsParEtape.constatation + 1
      }
    }));
    
    return newInfraction;
  }, [user, generateNumeroConstat]);

  // Mettre à jour une infraction
  const updateInfraction = useCallback(async (id: string, data: Partial<Infraction>): Promise<Infraction> => {
    if (!user) throw new Error('Utilisateur non authentifié');
    
    let updatedInfraction: Infraction | undefined;
    
    setInfractions(prev => {
      const index = prev.findIndex(i => i.id === id);
      if (index === -1) throw new Error('Infraction non trouvée');
      
      updatedInfraction = {
        ...prev[index],
        ...data,
        dateModification: new Date(),
        modifiePar: user.id
      };
      
      const newArray = [...prev];
      newArray[index] = updatedInfraction;
      return newArray;
    });
    
    if (!updatedInfraction) throw new Error('Erreur lors de la mise à jour');
    return updatedInfraction;
  }, [user]);

  // Supprimer une infraction
  const deleteInfraction = useCallback(async (id: string): Promise<boolean> => {
    setInfractions(prev => prev.filter(i => i.id !== id));
    return true;
  }, []);

  // Changer l'étape d'une infraction
  const changeInfractionEtape = useCallback(async (
    id: string, 
    newEtape: EtapeInfraction, 
    commentaire?: string
  ): Promise<boolean> => {
    if (!user) return false;
    
    const infraction = infractions.find(i => i.id === id);
    if (!infraction) return false;
    
    const oldEtape = infraction.etape;
    
    setInfractions(prev => {
      const index = prev.findIndex(i => i.id === id);
      if (index === -1) return prev;
      
      const newHistoriqueEntry = {
        id: `hist-${Date.now()}`,
        date: new Date(),
        action: `Changement d'étape: ${oldEtape} → ${newEtape}`,
        utilisateurId: user.id,
        utilisateurNom: `${user.prenom} ${user.nom}`,
        commentaire: commentaire || '',
        etapePrecedente: oldEtape,
        etapeNouvelle: newEtape
      };
      
      const updated = {
        ...prev[index],
        etape: newEtape,
        historique: [...prev[index].historique, newHistoriqueEntry],
        dateModification: new Date(),
        modifiePar: user.id,
        ...(newEtape === 'notification' ? { dateNotification: new Date() } : {}),
        ...(newEtape === 'regularisation' ? { dateRegularisation: new Date() } : {}),
        ...(newEtape === 'demolition' ? { dateDemolition: new Date() } : {}),
        ...(newEtape === 'decision_tribunal' ? { dateDecisionTribunal: new Date() } : {})
      };
      
      const newArray = [...prev];
      newArray[index] = updated;
      return newArray;
    });
    
    // Mettre à jour les statistiques
    setStats(prev => ({
      ...prev,
      infractionsParEtape: {
        ...prev.infractionsParEtape,
        [oldEtape]: Math.max(0, prev.infractionsParEtape[oldEtape] - 1),
        [newEtape]: prev.infractionsParEtape[newEtape] + 1
      }
    }));
    
    return true;
  }, [infractions, user]);

  // Filtrer les infractions
  const filterInfractions = useCallback((filters: InfractionFilters): Infraction[] => {
    return infractions.filter(infraction => {
      if (filters.etat && infraction.etat !== filters.etat) return false;
      if (filters.etape && infraction.etape !== filters.etape) return false;
      if (filters.type && infraction.typeInfraction !== filters.type) return false;
      if (filters.commune && infraction.location.commune !== filters.commune) return false;
      if (filters.autoriteLocale && infraction.autoriteLocale !== filters.autoriteLocale) return false;
      if (filters.priorite && infraction.priorite !== filters.priorite) return false;
      if (filters.agentId && infraction.agentId !== filters.agentId) return false;
      if (filters.dateDebut && infraction.dateConstat < filters.dateDebut) return false;
      if (filters.dateFin && infraction.dateConstat > filters.dateFin) return false;
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const searchableText = `
          ${infraction.numeroConstat}
          ${infraction.natureInfraction}
          ${infraction.contrevenant.nom}
          ${infraction.contrevenant.prenom || ''}
          ${infraction.adresse || ''}
          ${infraction.location.commune}
          ${infraction.autoriteLocale}
        `.toLowerCase();
        if (!searchableText.includes(query)) return false;
      }
      return true;
    });
  }, [infractions]);

  // Récupérer une tournée par ID
  const getTourneeById = useCallback((id: string): Tournee | undefined => {
    return tournees.find(t => t.id === id);
  }, [tournees]);

  // Créer une tournée
  const createTournee = useCallback(async (data: Partial<Tournee>): Promise<Tournee> => {
    if (!user) throw new Error('Utilisateur non authentifié');
    
    const newTournee: Tournee = {
      id: `tour-${Date.now()}`,
      nom: data.nom || 'Nouvelle tournée',
      datePlanifiee: data.datePlanifiee || new Date(),
      statut: 'planifiee',
      agentId: data.agentId || '',
      agentNom: mockUsers.find(u => u.id === data.agentId)?.prenom + ' ' + mockUsers.find(u => u.id === data.agentId)?.nom,
      commune: data.commune || '',
      secteur: data.secteur || '',
      objectifs: data.objectifs || '',
      infractionsConstatees: [],
      creePar: user.id,
      dateCreation: new Date(),
      ...data
    };
    
    setTournees(prev => [...prev, newTournee]);
    return newTournee;
  }, [user]);

  // Mettre à jour une tournée
  const updateTournee = useCallback(async (id: string, data: Partial<Tournee>): Promise<Tournee> => {
    let updatedTournee: Tournee | undefined;
    
    setTournees(prev => {
      const index = prev.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Tournée non trouvée');
      
      updatedTournee = { ...prev[index], ...data };
      const newArray = [...prev];
      newArray[index] = updatedTournee;
      return newArray;
    });
    
    if (!updatedTournee) throw new Error('Erreur lors de la mise à jour');
    return updatedTournee;
  }, []);

  // Supprimer une tournée
  const deleteTournee = useCallback(async (id: string): Promise<boolean> => {
    setTournees(prev => prev.filter(t => t.id !== id));
    return true;
  }, []);

  // Marquer une notification comme lue
  const markNotificationAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, lue: true } : n)
    );
  }, []);

  // Compter les notifications non lues
  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.lue && (!n.userId || n.userId === user?.id)).length;
  }, [notifications, user]);

  // Récupérer un PV par ID d'infraction
  const getPVByInfractionId = useCallback((infractionId: string): ProcesVerbal | undefined => {
    return pvs.find(p => p.infractionId === infractionId);
  }, [pvs]);

  // Générer un PV
  const generatePV = useCallback(async (infractionId: string): Promise<ProcesVerbal> => {
    if (!user) throw new Error('Utilisateur non authentifié');
    
    const infraction = infractions.find(i => i.id === infractionId);
    if (!infraction) throw new Error('Infraction non trouvée');
    
    const existingPV = pvs.find(p => p.infractionId === infractionId);
    if (existingPV) return existingPV;
    
    const newPV: ProcesVerbal = {
      id: `pv-${Date.now()}`,
      infractionId,
      numeroPV: infraction.numeroConstat,
      dateRedaction: new Date(),
      redigePar: user.id,
      contenu: `PROCÈS-VERBAL DE CONSTAT N° ${infraction.numeroConstat}

Nous soussigné, ${user.prenom} ${user.nom}, agent assermenté de contrôle de l'urbanisme,

Constatons ce jour, le ${format(infraction.dateConstat, 'dd MMMM yyyy', { locale: fr })}, à ${infraction.heureConstat}, au lieu-dit ${infraction.adresse || 'non précisé'}, ${infraction.location.commune},

Ce qui suit:

${infraction.natureInfraction}

${infraction.description}

Cette infraction est constatée en violation de l'${infraction.articleLoi || 'article non précisé'} de la ${infraction.baseLegale === 'loi_12_90' ? 'Loi 12-90' : infraction.baseLegale === 'loi_66_12' ? 'Loi 66-12' : 'texte réglementaire'} relative à l'urbanisme.

Autorité locale: ${infraction.autoriteLocale}

Coordonnées GPS: ${infraction.gps.latitude}, ${infraction.gps.longitude}

Contrevenant: ${infraction.contrevenant.prenom || ''} ${infraction.contrevenant.nom}
${infraction.contrevenant.cin ? `CIN: ${infraction.contrevenant.cin}` : ''}
${infraction.contrevenant.adresse ? `Adresse: ${infraction.contrevenant.adresse}` : ''}

Le contrevenant a été informé de ses droits et obligations.

Fait à ${infraction.location.commune}, le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })}

Signature de l'agent`
    };
    
    setPvs(prev => [...prev, newPV]);
    return newPV;
  }, [infractions, pvs, user]);

  // Statistiques par commune
  const getStatsByCommune = useCallback(() => {
    const stats: Record<string, { count: number; regularisees: number }> = {};
    
    infractions.forEach(inf => {
      const commune = inf.location.commune;
      if (!stats[commune]) {
        stats[commune] = { count: 0, regularisees: 0 };
      }
      stats[commune].count++;
      if (inf.etape === 'regularisation') {
        stats[commune].regularisees++;
      }
    });
    
    return Object.entries(stats).map(([commune, data]) => ({
      commune,
      count: data.count,
      regularisees: data.regularisees
    }));
  }, [infractions]);

  // Infractions récentes
  const getRecentInfractions = useCallback((limit: number): Infraction[] => {
    return [...infractions]
      .sort((a, b) => b.dateCreation.getTime() - a.dateCreation.getTime())
      .slice(0, limit);
  }, [infractions]);

  // Infractions par agent
  const getInfractionsByAgent = useCallback((agentId: string): Infraction[] => {
    return infractions.filter(i => i.agentId === agentId);
  }, [infractions]);

  const value: InfractionContextType = {
    infractions,
    getInfractionById,
    createInfraction,
    updateInfraction,
    deleteInfraction,
    changeInfractionEtape,
    filterInfractions,
    tournees,
    getTourneeById,
    createTournee,
    updateTournee,
    deleteTournee,
    stats,
    notifications,
    markNotificationAsRead,
    unreadCount,
    getPVByInfractionId,
    generatePV,
    generateNumeroConstat,
    getStatsByCommune,
    getRecentInfractions,
    getInfractionsByAgent
  };

  return (
    <InfractionContext.Provider value={value}>
      {children}
    </InfractionContext.Provider>
  );
}

export function useInfraction() {
  const context = useContext(InfractionContext);
  if (context === undefined) {
    throw new Error('useInfraction must be used within an InfractionProvider');
  }
  return context;
}
