import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useInfraction } from '@/contexts/InfractionContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Printer,
  Download,
  AlertCircle
} from 'lucide-react';
import { 
  INFRACTION_ETAT_LABELS,
  ETAPE_INFRACTION_LABELS,
  BASE_LEGALE_LABELS
} from '@/types';
import type { InfractionEtat, EtapeInfraction } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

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

export function PVView() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getInfractionById, getPVByInfractionId, generatePV } = useInfraction();

  const infraction = id ? getInfractionById(id) : null;
  const pv = id ? getPVByInfractionId(id) : null;

  // Générer le PV s'il n'existe pas encore
  useEffect(() => {
    if (infraction && !pv && id) {
      generatePV(id);
    }
  }, [infraction, pv, id, generatePV]);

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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header (caché lors de l'impression) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate(`/infractions/${infraction.id}`)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Procès-Verbal</h1>
            <p className="text-slate-500">{infraction.numeroConstat}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Imprimer
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Télécharger PDF
          </Button>
        </div>
      </div>

      {/* Contenu du PV */}
      <Card className="print:shadow-none print:border-none">
        <CardContent className="p-8 print:p-0">
          {/* En-tête officiel */}
          <div className="text-center border-b-2 border-slate-800 pb-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div className="text-left">
                <p className="font-bold text-lg">ROYAUME DU MAROC</p>
                <p>Province X</p>
                <p>Service de Contrôle de l'Urbanisme</p>
              </div>
              <div className="text-right">
                <p className="font-bold">N° {infraction.numeroConstat}</p>
                <p>Date: {format(new Date(infraction.dateConstat), 'dd MMMM yyyy', { locale: fr })}</p>
              </div>
            </div>
            <h2 className="text-2xl font-bold mt-6">PROCÈS-VERBAL DE CONSTAT</h2>
            <p className="text-slate-600 mt-2">Infraction au code de l'urbanisme</p>
          </div>

          {/* Badges d'état */}
          <div className="flex gap-2 mb-6 print:hidden">
            <Badge className={etatColors[infraction.etat]}>
              {INFRACTION_ETAT_LABELS[infraction.etat]}
            </Badge>
            <Badge className={etapeColors[infraction.etape]}>
              {ETAPE_INFRACTION_LABELS[infraction.etape]}
            </Badge>
          </div>

          {/* Corps du PV */}
          <div className="space-y-6 text-justify">
            {/* Section 1: Identification */}
            <section>
              <h3 className="font-bold text-lg border-b border-slate-300 mb-3">
                1. IDENTIFICATION DU CONSTAT
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">N° Constat</p>
                  <p className="font-medium">{infraction.numeroConstat}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Date et heure</p>
                  <p className="font-medium">
                    {format(new Date(infraction.dateConstat), 'dd/MM/yyyy')} à {infraction.heureConstat}
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2: Localisation */}
            <section>
              <h3 className="font-bold text-lg border-b border-slate-300 mb-3">
                2. LOCALISATION
              </h3>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600">Commune</p>
                    <p className="font-medium">{infraction.location.commune}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Douar</p>
                    <p className="font-medium">{infraction.location.douar || 'Non précisé'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Autorité locale</p>
                  <p className="font-medium">{infraction.autoriteLocale}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Adresse précise</p>
                  <p className="font-medium">{infraction.adresse}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Coordonnées GPS</p>
                  <p className="font-medium">
                    Latitude: {infraction.gps.latitude}, Longitude: {infraction.gps.longitude}
                  </p>
                </div>
              </div>
            </section>

            {/* Section 3: Agent */}
            <section>
              <h3 className="font-bold text-lg border-b border-slate-300 mb-3">
                3. AGENT RESPONSABLE
              </h3>
              <p className="font-medium">{infraction.agentNom}</p>
              <p className="text-sm text-slate-600">Agent assermenté de contrôle de l'urbanisme</p>
            </section>

            {/* Section 4: Infraction */}
            <section>
              <h3 className="font-bold text-lg border-b border-slate-300 mb-3">
                4. CONSTAT DE L'INFRACTION
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-slate-600">Nature de l'infraction</p>
                  <p className="font-medium">{infraction.natureInfraction}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Base légale</p>
                  <p className="font-medium">
                    {BASE_LEGALE_LABELS[infraction.baseLegale]}
                    {infraction.articleLoi && ` - ${infraction.articleLoi}`}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Description détaillée</p>
                  <p className="font-medium whitespace-pre-wrap bg-slate-50 p-3 rounded">
                    {infraction.description}
                  </p>
                </div>
              </div>
            </section>

            {/* Section 5: Contrevenant */}
            <section>
              <h3 className="font-bold text-lg border-b border-slate-300 mb-3">
                5. IDENTIFICATION DU CONTREVENANT
              </h3>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600">Nom / Raison sociale</p>
                    <p className="font-medium">
                      {infraction.contrevenant.prenom} {infraction.contrevenant.nom}
                    </p>
                  </div>
                  {infraction.contrevenant.cin && (
                    <div>
                      <p className="text-sm text-slate-600">CIN</p>
                      <p className="font-medium">{infraction.contrevenant.cin}</p>
                    </div>
                  )}
                </div>
                {infraction.contrevenant.representant && (
                  <div>
                    <p className="text-sm text-slate-600">Représentant</p>
                    <p className="font-medium">{infraction.contrevenant.representant}</p>
                  </div>
                )}
                {infraction.contrevenant.adresse && (
                  <div>
                    <p className="text-sm text-slate-600">Adresse</p>
                    <p className="font-medium">{infraction.contrevenant.adresse}</p>
                  </div>
                )}
                {infraction.contrevenant.telephone && (
                  <div>
                    <p className="text-sm text-slate-600">Téléphone</p>
                    <p className="font-medium">{infraction.contrevenant.telephone}</p>
                  </div>
                )}
              </div>
            </section>

            {/* Section 6: Mentions légales */}
            <section>
              <h3 className="font-bold text-lg border-b border-slate-300 mb-3">
                6. MENTIONS LÉGALES
              </h3>
              <p className="text-sm leading-relaxed">
                Nous soussigné, <strong>{infraction.agentNom}</strong>, agent assermenté de contrôle 
                de l'urbanisme, certifions avoir procédé au constat de l'infraction décrite ci-dessus 
                en date du {format(new Date(infraction.dateConstat), 'dd MMMM yyyy', { locale: fr })}, 
                à {infraction.heureConstat}, au lieu-dit {infraction.adresse}, {infraction.location.commune}.
              </p>
              <p className="text-sm leading-relaxed mt-3">
                Cette infraction est constatée en violation de 
                {infraction.articleLoi ? ` l'${infraction.articleLoi} de ` : ' '}
                la {infraction.baseLegale === 'loi_12_90' ? 'Loi 12-90' : 
                     infraction.baseLegale === 'loi_66_12' ? 'Loi 66-12' : 
                     'texte réglementaire'} relative à l'urbanisme.
              </p>
              <p className="text-sm leading-relaxed mt-3">
                Le contrevenant a été informé de ses droits et obligations conformément à la législation 
                en vigueur. Il dispose d'un délai de 30 jours à compter de la notification pour 
                régulariser sa situation ou faire valoir ses observations.
              </p>
            </section>

            {/* Section 7: Signatures */}
            <section className="mt-12">
              <h3 className="font-bold text-lg border-b border-slate-300 mb-6">
                7. SIGNATURES
              </h3>
              <div className="grid grid-cols-2 gap-8 mt-8">
                <div className="text-center">
                  <p className="text-sm text-slate-600 mb-8">Signature de l'agent</p>
                  <div className="h-24 border-b border-slate-400"></div>
                  <p className="mt-2 font-medium">{infraction.agentNom}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-slate-600 mb-8">Signature du contrevenant</p>
                  <div className="h-24 border-b border-slate-400"></div>
                  <p className="mt-2 font-medium">
                    {infraction.contrevenant.prenom} {infraction.contrevenant.nom}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Pied de page */}
          <div className="mt-12 pt-6 border-t border-slate-300 text-center text-sm text-slate-500">
            <p>Document établi le {format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
            <p>Service de Contrôle de l'Urbanisme - Province X</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
