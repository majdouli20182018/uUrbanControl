import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useInfraction } from '@/contexts/InfractionContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

import {
  ArrowLeft,
  Edit,
  FileText,
  Trash2,
  MapPin,
  Calendar,
  User,
  AlertCircle,
  CheckCircle,
  History,
  Camera,
  Paperclip,
  ChevronRight,
  Navigation
} from 'lucide-react';
import { 
  INFRACTION_ETAT_LABELS,
  ETAPE_INFRACTION_LABELS,
  INFRACTION_TYPE_LABELS,
  PRIORITY_LABELS,
  BASE_LEGALE_LABELS
} from '@/types';
import type { EtapeInfraction, InfractionEtat } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { openPVForPrint } from '@/lib/pdfGenerator';

// Couleurs pour les états
const etatColors: Record<InfractionEtat, string> = {
  en_cours: 'bg-blue-100 text-blue-700',
  arret: 'bg-red-100 text-red-700'
};

// Couleurs pour les étapes
const etapeColors: Record<EtapeInfraction, string> = {
  constatation: 'bg-amber-100 text-amber-700',
  notification: 'bg-purple-100 text-purple-700',
  regularisation: 'bg-emerald-100 text-emerald-700',
  demolition: 'bg-orange-100 text-orange-700',
  decision_tribunal: 'bg-red-100 text-red-700'
};

// Couleurs pour les priorités
const priorityColors: Record<string, string> = {
  critique: 'bg-red-100 text-red-700',
  haute: 'bg-orange-100 text-orange-700',
  normale: 'bg-blue-100 text-blue-700',
  basse: 'bg-slate-100 text-slate-700'
};

// Actions possibles par étape
const etapeActions: Record<EtapeInfraction, { next: EtapeInfraction; label: string; color: string }[]> = {
  constatation: [
    { next: 'notification', label: 'Passer à la notification', color: 'bg-purple-600' }
  ],
  notification: [
    { next: 'regularisation', label: 'Passer à la régularisation', color: 'bg-emerald-600' },
    { next: 'demolition', label: 'Passer à la démolition', color: 'bg-orange-600' },
    { next: 'decision_tribunal', label: 'Transmettre au tribunal', color: 'bg-red-600' }
  ],
  regularisation: [
    { next: 'notification', label: 'Retour à la notification', color: 'bg-purple-600' }
  ],
  demolition: [
    { next: 'notification', label: 'Retour à la notification', color: 'bg-purple-600' }
  ],
  decision_tribunal: [
    { next: 'notification', label: 'Retour à la notification', color: 'bg-purple-600' }
  ]
};

export function InfractionDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getInfractionById, changeInfractionEtape, deleteInfraction, generatePV, getPVByInfractionId } = useInfraction();
  const { hasPermission } = useAuth();

  const infraction = id ? getInfractionById(id) : null;
  const pv = id ? getPVByInfractionId(id) : null;

  const [showEtapeDialog, setShowEtapeDialog] = useState(false);
  const [selectedAction, setSelectedAction] = useState<{ next: EtapeInfraction; label: string } | null>(null);
  const [commentaire, setCommentaire] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!infraction) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="h-16 w-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">Infraction non trouvée</h2>
        <p className="text-slate-500 mb-4">L'infraction demandée n'existe pas ou a été supprimée</p>
        <Button onClick={() => navigate('/infractions')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à la liste
        </Button>
      </div>
    );
  }

  const handleEtapeChange = async () => {
    if (!selectedAction) return;
    
    setIsProcessing(true);
    await changeInfractionEtape(infraction.id, selectedAction.next, commentaire);
    setIsProcessing(false);
    setShowEtapeDialog(false);
    setSelectedAction(null);
    setCommentaire('');
  };

  const handleDelete = async () => {
    if (window.confirm('Voulez-vous vraiment supprimer cette infraction ?')) {
      await deleteInfraction(infraction.id);
      navigate('/infractions');
    }
  };

  const handleGeneratePV = async () => {
    const newPV = await generatePV(infraction.id);
    openPVForPrint(infraction, newPV);
  };

  const handleViewPV = () => {
    if (pv) {
      openPVForPrint(infraction, pv);
    }
  };

  const availableActions = etapeActions[infraction.etape];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/infractions')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900">{infraction.numeroConstat}</h1>
              <Badge className={etatColors[infraction.etat]}>
                {INFRACTION_ETAT_LABELS[infraction.etat]}
              </Badge>
              <Badge className={etapeColors[infraction.etape]}>
                {ETAPE_INFRACTION_LABELS[infraction.etape]}
              </Badge>
              <Badge className={priorityColors[infraction.priorite]}>
                {PRIORITY_LABELS[infraction.priorite]}
              </Badge>
            </div>
            <p className="text-slate-500">
              Créé le {format(new Date(infraction.dateCreation), 'dd MMMM yyyy à HH:mm', { locale: fr })}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {pv ? (
            <Button variant="outline" onClick={handleViewPV}>
              <FileText className="h-4 w-4 mr-2" />
              Voir le PV
            </Button>
          ) : (
            <Button variant="outline" onClick={handleGeneratePV}>
              <FileText className="h-4 w-4 mr-2" />
              Générer le PV
            </Button>
          )}
          {hasPermission('update') && (
            <Button variant="outline" onClick={() => navigate(`/infractions/${infraction.id}/modifier`)}>
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Button>
          )}
          {hasPermission('delete') && (
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          )}
        </div>
      </div>

      {/* Actions de changement d'étape */}
      {availableActions.length > 0 && hasPermission('update') && (
        <Card className="bg-slate-50 border-slate-200">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-slate-700 mb-3">Actions disponibles</p>
            <div className="flex flex-wrap gap-2">
              {availableActions.map((action) => (
                <Button
                  key={action.next}
                  className={action.color}
                  onClick={() => {
                    setSelectedAction(action);
                    setShowEtapeDialog(true);
                  }}
                >
                  <ChevronRight className="h-4 w-4 mr-1" />
                  {action.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contenu principal */}
      <Tabs defaultValue="details" className="space-y-4">
        <TabsList>
          <TabsTrigger value="details">Détails</TabsTrigger>
          <TabsTrigger value="historique">Historique</TabsTrigger>
          <TabsTrigger value="documents">Documents & Photos</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            {/* Identification */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="h-5 w-5 text-emerald-600" />
                  1. Identification du constat
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">N° Constat</p>
                    <p className="font-medium">{infraction.numeroConstat}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Date et heure</p>
                    <p className="font-medium">
                      {format(new Date(infraction.dateConstat), 'dd/MM/yyyy')} à {infraction.heureConstat}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Localisation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="h-5 w-5 text-emerald-600" />
                  2. Localisation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">3. Commune</p>
                    <p className="font-medium">{infraction.location.commune}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">4. Douar</p>
                    <p className="font-medium">{infraction.location.douar || '-'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-500">5. Autorité locale</p>
                  <p className="font-medium">{infraction.autoriteLocale}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">8. Adresse</p>
                  <p className="font-medium">{infraction.adresse}</p>
                </div>
              </CardContent>
            </Card>

            {/* GPS */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Navigation className="h-5 w-5 text-emerald-600" />
                  13. Localisation GPS
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">Latitude</p>
                    <p className="font-medium">{infraction.gps.latitude}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Longitude</p>
                    <p className="font-medium">{infraction.gps.longitude}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Agent */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="h-5 w-5 text-emerald-600" />
                  6. Agent responsable
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-medium">{infraction.agentNom}</p>
              </CardContent>
            </Card>

            {/* Infraction */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <AlertCircle className="h-5 w-5 text-emerald-600" />
                  Détails de l'infraction
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">7. Nature de l'infraction</p>
                    <p className="font-medium">{infraction.natureInfraction}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Type</p>
                    <p className="font-medium">{INFRACTION_TYPE_LABELS[infraction.typeInfraction]}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">9. Base légale</p>
                    <p className="font-medium">
                      {BASE_LEGALE_LABELS[infraction.baseLegale]}
                      {infraction.articleLoi && ` - ${infraction.articleLoi}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">10. État</p>
                    <Badge className={etatColors[infraction.etat]}>
                      {INFRACTION_ETAT_LABELS[infraction.etat]}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">11. Priorité</p>
                    <Badge className={priorityColors[infraction.priorite]}>
                      {PRIORITY_LABELS[infraction.priorite]}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">12. Étape</p>
                    <Badge className={etapeColors[infraction.etape]}>
                      {ETAPE_INFRACTION_LABELS[infraction.etape]}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-500">14. Description détaillée</p>
                  <p className="text-slate-700 whitespace-pre-wrap bg-slate-50 p-3 rounded-lg">
                    {infraction.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Contrevenant */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="h-5 w-5 text-emerald-600" />
                  Contrevenant
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500">Nom / Raison sociale</p>
                  <p className="font-medium">
                    {infraction.contrevenant.prenom} {infraction.contrevenant.nom}
                  </p>
                </div>
                {infraction.contrevenant.cin && (
                  <div>
                    <p className="text-sm text-slate-500">CIN</p>
                    <p className="font-medium">{infraction.contrevenant.cin}</p>
                  </div>
                )}
                {infraction.contrevenant.representant && (
                  <div>
                    <p className="text-sm text-slate-500">Représentant</p>
                    <p className="font-medium">{infraction.contrevenant.representant}</p>
                  </div>
                )}
                {infraction.contrevenant.adresse && (
                  <div>
                    <p className="text-sm text-slate-500">Adresse</p>
                    <p className="font-medium">{infraction.contrevenant.adresse}</p>
                  </div>
                )}
                {infraction.contrevenant.telephone && (
                  <div>
                    <p className="text-sm text-slate-500">Téléphone</p>
                    <p className="font-medium">{infraction.contrevenant.telephone}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Suivi procédural */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="h-5 w-5 text-emerald-600" />
                  Suivi procédural
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500">Date de notification</p>
                    <p className="font-medium">
                      {infraction.dateNotification 
                        ? format(new Date(infraction.dateNotification), 'dd/MM/yyyy')
                        : 'Non notifié'}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500">Date de régularisation</p>
                    <p className="font-medium">
                      {infraction.dateRegularisation 
                        ? format(new Date(infraction.dateRegularisation), 'dd/MM/yyyy')
                        : 'Non régularisé'}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500">Date de démolition</p>
                    <p className="font-medium">
                      {infraction.dateDemolition 
                        ? format(new Date(infraction.dateDemolition), 'dd/MM/yyyy')
                        : 'Non démoli'}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500">Décision du tribunal</p>
                    <p className="font-medium">
                      {infraction.dateDecisionTribunal 
                        ? format(new Date(infraction.dateDecisionTribunal), 'dd/MM/yyyy')
                        : 'Non transmis'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="historique">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5 text-emerald-600" />
                Historique des actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {infraction.historique.length === 0 ? (
                  <p className="text-slate-500 text-center py-8">Aucun historique disponible</p>
                ) : (
                  [...infraction.historique].reverse().map((entry, index) => (
                    <div key={entry.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                          <History className="h-4 w-4 text-emerald-600" />
                        </div>
                        {index < infraction.historique.length - 1 && (
                          <div className="w-0.5 flex-1 bg-slate-200 my-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{entry.action}</p>
                          <span className="text-sm text-slate-400">
                            {format(new Date(entry.date), 'dd/MM/yyyy à HH:mm')}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">
                          Par {entry.utilisateurNom}
                        </p>
                        {entry.commentaire && (
                          <p className="text-sm text-slate-600 mt-1 bg-slate-50 p-2 rounded">
                            {entry.commentaire}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <div className="grid lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5 text-emerald-600" />
                  Photos
                </CardTitle>
              </CardHeader>
              <CardContent>
                {infraction.photos.length === 0 ? (
                  <div className="text-center py-8">
                    <Camera className="h-12 w-12 text-slate-300 mx-auto mb-2" />
                    <p className="text-slate-500">Aucune photo</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {infraction.photos.map((photo) => (
                      <div key={photo.id} className="relative group">
                        <img
                          src={photo.url}
                          alt={photo.description || 'Photo'}
                          className="w-full h-40 object-cover rounded-lg"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                          <p className="text-white text-sm text-center px-2">
                            {photo.description || 'Photo'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Paperclip className="h-5 w-5 text-emerald-600" />
                  Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                {infraction.documents.length === 0 ? (
                  <div className="text-center py-8">
                    <Paperclip className="h-12 w-12 text-slate-300 mx-auto mb-2" />
                    <p className="text-slate-500">Aucun document</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {infraction.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                        <FileText className="h-5 w-5 text-slate-400" />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{doc.nom}</p>
                          <p className="text-xs text-slate-500">
                            {(doc.taille / 1024).toFixed(1)} KB
                          </p>
                        </div>
                        <Button variant="ghost" size="sm">
                          Télécharger
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog de changement d'étape */}
      <Dialog open={showEtapeDialog} onOpenChange={setShowEtapeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Changer l'étape</DialogTitle>
            <DialogDescription>
              Vous allez passer l'étape de cette infraction à :
              <span className="font-medium block mt-2">
                "{selectedAction && ETAPE_INFRACTION_LABELS[selectedAction.next]}"
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="commentaire">Commentaire (optionnel)</Label>
              <Textarea
                id="commentaire"
                value={commentaire}
                onChange={(e) => setCommentaire(e.target.value)}
                placeholder="Ajoutez un commentaire sur cette action..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEtapeDialog(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleEtapeChange} 
              disabled={isProcessing}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Traitement...
                </span>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirmer
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
