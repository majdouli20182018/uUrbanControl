import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useInfraction } from '@/contexts/InfractionContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import {
  ArrowLeft,
  Edit,
  Trash2,
  Calendar,
  User,
  MapPin,
  Play,
  CheckCircle,
  X,
  Route,
  AlertCircle,
  Plus,
  FileText
} from 'lucide-react';
import type { TourneeStatus } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const statusColors: Record<TourneeStatus, string> = {
  planifiee: 'bg-blue-100 text-blue-700',
  en_cours: 'bg-amber-100 text-amber-700',
  terminee: 'bg-emerald-100 text-emerald-700',
  annulee: 'bg-red-100 text-red-700'
};

const statusLabels: Record<TourneeStatus, string> = {
  planifiee: 'Planifiée',
  en_cours: 'En cours',
  terminee: 'Terminée',
  annulee: 'Annulée'
};

export function TourneeDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getTourneeById, updateTournee, infractions, deleteTournee } = useInfraction();
  const { hasPermission } = useAuth();

  const tournee = id ? getTourneeById(id) : null;

  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!tournee) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="h-16 w-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">Tournée non trouvée</h2>
        <p className="text-slate-500 mb-4">La tournée demandée n'existe pas ou a été supprimée</p>
        <Button onClick={() => navigate('/tournees')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à la liste
        </Button>
      </div>
    );
  }

  // Récupérer les infractions liées à cette tournée
  const tourneeInfractions = infractions.filter(inf => 
    tournee.infractionsConstatees.includes(inf.id)
  );

  const handleStart = async () => {
    setIsProcessing(true);
    await updateTournee(tournee.id, {
      statut: 'en_cours',
      dateDebut: new Date()
    });
    setIsProcessing(false);
  };

  const handleEnd = async () => {
    setIsProcessing(true);
    await updateTournee(tournee.id, {
      statut: 'terminee',
      dateFin: new Date()
    });
    setIsProcessing(false);
  };

  const handleCancel = async () => {
    setIsProcessing(true);
    await updateTournee(tournee.id, {
      statut: 'annulee'
    });
    setIsProcessing(false);
    setShowCancelDialog(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Voulez-vous vraiment supprimer cette tournée ?')) {
      await deleteTournee(tournee.id);
      navigate('/tournees');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/tournees')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900">{tournee.nom}</h1>
              <Badge className={statusColors[tournee.statut]}>
                {statusLabels[tournee.statut]}
              </Badge>
            </div>
            <p className="text-slate-500">
              Créée le {format(new Date(tournee.dateCreation), 'dd MMMM yyyy', { locale: fr })}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {tournee.statut === 'planifiee' && hasPermission('update') && (
            <Button 
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleStart}
              disabled={isProcessing}
            >
              <Play className="h-4 w-4 mr-2" />
              Démarrer
            </Button>
          )}
          {tournee.statut === 'en_cours' && hasPermission('update') && (
            <Button 
              variant="outline"
              onClick={handleEnd}
              disabled={isProcessing}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Terminer
            </Button>
          )}
          {tournee.statut === 'planifiee' && hasPermission('update') && (
            <Button 
              variant="outline"
              onClick={() => setShowCancelDialog(true)}
            >
              <X className="h-4 w-4 mr-2" />
              Annuler
            </Button>
          )}
          {hasPermission('update') && (
            <Button 
              variant="outline"
              onClick={() => navigate(`/tournees/${tournee.id}/modifier`)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Button>
          )}
          {hasPermission('delete') && (
            <Button 
              variant="destructive"
              onClick={handleDelete}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          )}
        </div>
      </div>

      {/* Informations principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Date planifiée</p>
                <p className="font-medium">
                  {format(new Date(tournee.datePlanifiee), 'dd/MM/yyyy')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <User className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Agent</p>
                <p className="font-medium">{tournee.agentNom || 'Non assigné'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Commune</p>
                <p className="font-medium">{tournee.commune}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <FileText className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Infractions</p>
                <p className="font-medium">{tournee.infractionsConstatees.length} constatée(s)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contenu avec onglets */}
      <Tabs defaultValue="details" className="space-y-4">
        <TabsList>
          <TabsTrigger value="details">Détails</TabsTrigger>
          <TabsTrigger value="infractions">Infractions constatées</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Route className="h-5 w-5 text-emerald-600" />
                Informations de la tournée
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Nom de la tournée</p>
                  <p className="font-medium">{tournee.nom}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Statut</p>
                  <Badge className={statusColors[tournee.statut]}>
                    {statusLabels[tournee.statut]}
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Date de début</p>
                  <p className="font-medium">
                    {tournee.dateDebut 
                      ? format(new Date(tournee.dateDebut), 'dd/MM/yyyy à HH:mm')
                      : 'Non démarrée'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Date de fin</p>
                  <p className="font-medium">
                    {tournee.dateFin 
                      ? format(new Date(tournee.dateFin), 'dd/MM/yyyy à HH:mm')
                      : 'Non terminée'}
                  </p>
                </div>
              </div>
              {tournee.secteur && (
                <div>
                  <p className="text-sm text-slate-500">Secteur</p>
                  <p className="font-medium">{tournee.secteur}</p>
                </div>
              )}
              {tournee.objectifs && (
                <div>
                  <p className="text-sm text-slate-500">Objectifs</p>
                  <p className="font-medium whitespace-pre-wrap">{tournee.objectifs}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="infractions">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5 text-emerald-600" />
                Infractions constatées
              </CardTitle>
              {tournee.statut === 'en_cours' && (
                <Button 
                  size="sm"
                  onClick={() => navigate(`/infractions/nouvelle?tournee=${tournee.id}`)}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une infraction
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {tourneeInfractions.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-500">Aucune infraction constatée</p>
                  {tournee.statut === 'en_cours' && (
                    <Button 
                      variant="link" 
                      onClick={() => navigate(`/infractions/nouvelle?tournee=${tournee.id}`)}
                    >
                      Ajouter une infraction
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {tourneeInfractions.map((infraction) => (
                    <div 
                      key={infraction.id} 
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100"
                      onClick={() => navigate(`/infractions/${infraction.id}`)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                          <FileText className="h-4 w-4 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{infraction.numeroConstat}</p>
                          <p className="text-xs text-slate-500">
                            {infraction.natureInfraction}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {infraction.location.commune}
                        </Badge>
                        <Button variant="ghost" size="sm">
                          Voir
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog d'annulation */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Annuler la tournée</DialogTitle>
            <DialogDescription>
              Vous êtes sur le point d'annuler cette tournée. Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="cancelReason">Motif d'annulation (optionnel)</Label>
              <Textarea
                id="cancelReason"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Indiquez le motif de l'annulation..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleCancel} 
              disabled={isProcessing}
              variant="destructive"
            >
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Traitement...
                </span>
              ) : (
                <>
                  <X className="h-4 w-4 mr-2" />
                  Confirmer l'annulation
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
