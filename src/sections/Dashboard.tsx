import { useNavigate } from 'react-router-dom';
import { useInfraction } from '@/contexts/InfractionContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileWarning,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  MapPin,
  Calendar,
  Plus,
  ArrowRight,
  BarChart3,
  PieChart,
  Activity,
  Route
} from 'lucide-react';
import { 
  ETAPE_INFRACTION_LABELS,
  PRIORITY_LABELS
} from '@/types';
import type { Priority, EtapeInfraction } from '@/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

// Composant pour les cartes de statistiques
function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  trend,
  trendUp,
  color,
  onClick
}: { 
  title: string;
  value: string | number;
  description?: string;
  icon: React.ElementType;
  trend?: string;
  trendUp?: boolean;
  color: string;
  onClick?: () => void;
}) {
  return (
    <Card 
      className={cn(
        "hover:shadow-lg transition-shadow cursor-pointer",
        onClick && "hover:border-emerald-300"
      )}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-3xl font-bold">{value}</p>
            {description && (
              <p className="text-xs text-slate-400">{description}</p>
            )}
            {trend && (
              <div className={cn(
                "flex items-center gap-1 text-sm",
                trendUp ? "text-emerald-600" : "text-red-600"
              )}>
                <TrendingUp className="h-4 w-4" />
                <span>{trend}</span>
              </div>
            )}
          </div>
          <div className={cn("p-3 rounded-xl", color)}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Barre de progression pour les statistiques
function ProgressBar({ 
  label, 
  value, 
  total, 
  color = 'bg-emerald-500' 
}: { 
  label: string; 
  value: number; 
  total: number;
  color?: string;
}) {
  const percentage = total > 0 ? (value / total) * 100 : 0;
  
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium">{value} ({percentage.toFixed(1)}%)</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const { stats, getRecentInfractions, tournees } = useInfraction();

  const recentInfractions = getRecentInfractions(5);
  const upcomingTournees = tournees
    .filter(t => t.statut === 'planifiee')
    .slice(0, 3);

  // Calculer les statistiques dérivées
  const infractionsEnCours = stats.infractionsParEtat['en_cours'] || 0;
  const infractionsArret = stats.infractionsParEtat['arret'] || 0;
  
  const tauxRegularisation = stats.totalInfractions > 0 
    ? (((stats.infractionsParEtape.regularisation || 0) / stats.totalInfractions) * 100).toFixed(1)
    : '0';

  // Couleurs pour les étapes
  const etapeColors: Record<EtapeInfraction, string> = {
    constatation: 'bg-amber-500',
    notification: 'bg-purple-500',
    regularisation: 'bg-emerald-500',
    demolition: 'bg-orange-500',
    decision_tribunal: 'bg-red-500'
  };

  // Couleurs pour les priorités
  const priorityColors: Record<Priority, string> = {
    critique: 'bg-red-500',
    haute: 'bg-orange-500',
    normale: 'bg-blue-500',
    basse: 'bg-slate-400'
  };

  return (
    <div className="space-y-6">
      {/* Header avec message de bienvenue */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Bienvenue, {user?.prenom}
          </h1>
          <p className="text-slate-500">
            Voici un aperçu de l'activité de contrôle de l'urbanisme
          </p>
        </div>
        <div className="flex gap-2">
          {hasPermission('create') && (
            <Button 
              onClick={() => navigate('/infractions/nouvelle')}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle infraction
            </Button>
          )}
          <Button 
            variant="outline"
            onClick={() => navigate('/statistiques')}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Statistiques détaillées
          </Button>
        </div>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Infractions"
          value={stats.totalInfractions}
          description="Total des infractions enregistrées"
          icon={FileWarning}
          color="bg-blue-500"
          onClick={() => navigate('/infractions')}
        />
        <StatCard
          title="En cours"
          value={infractionsEnCours}
          description="Infractions en traitement"
          icon={Activity}
          color="bg-amber-500"
          onClick={() => navigate('/infractions?etat=en_cours')}
        />
        <StatCard
          title="Taux de régularisation"
          value={`${tauxRegularisation}%`}
          description={`${stats.infractionsParEtape.regularisation || 0} infractions régularisées`}
          icon={CheckCircle}
          trend="+2.3% ce mois"
          trendUp={true}
          color="bg-emerald-500"
        />
        <StatCard
          title="En arrêt"
          value={infractionsArret}
          description="Infractions en arrêt"
          icon={AlertTriangle}
          color="bg-red-500"
          onClick={() => navigate('/infractions?etat=arret')}
        />
      </div>

      {/* Contenu principal */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Colonne gauche - Répartition */}
        <div className="lg:col-span-2 space-y-6">
          {/* Répartition par étape */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-emerald-600" />
                Infractions par étape
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(stats.infractionsParEtape)
                .sort(([,a], [,b]) => b - a)
                .map(([etape, count]) => (
                  <ProgressBar
                    key={etape}
                    label={ETAPE_INFRACTION_LABELS[etape as EtapeInfraction]}
                    value={count}
                    total={stats.totalInfractions}
                    color={etapeColors[etape as EtapeInfraction]}
                  />
                ))}
            </CardContent>
          </Card>

          {/* Évolution mensuelle */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
                Évolution mensuelle
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2 h-48">
                {stats.infractionsParMois.map((item, index) => {
                  const maxValue = Math.max(...stats.infractionsParMois.map(i => i.count));
                  const height = maxValue > 0 ? (item.count / maxValue) * 100 : 0;
                  
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                      <div 
                        className="w-full bg-emerald-500 rounded-t-md transition-all hover:bg-emerald-600"
                        style={{ height: `${height}%`, minHeight: '4px' }}
                        title={`${item.mois}: ${item.count} infractions`}
                      />
                      <span className="text-xs text-slate-500 whitespace-nowrap">
                        {item.mois.split(' ')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Colonne droite - Infos récentes */}
        <div className="space-y-6">
          {/* Infractions récentes */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">
                Infractions récentes
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/infractions')}
              >
                Voir tout
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentInfractions.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  Aucune infraction récente
                </p>
              ) : (
                recentInfractions.map((infraction) => (
                  <div 
                    key={infraction.id}
                    className="p-3 rounded-lg border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/infractions/${infraction.id}`)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {infraction.numeroConstat}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {infraction.natureInfraction}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          <span className="text-xs text-slate-400">
                            {infraction.location.commune}
                          </span>
                        </div>
                      </div>
                      <Badge 
                        variant="secondary"
                        className={cn(
                          priorityColors[infraction.priorite].replace('bg-', 'bg-').replace('500', '100'),
                          priorityColors[infraction.priorite].replace('bg-', 'text-').replace('500', '700')
                        )}
                      >
                        {PRIORITY_LABELS[infraction.priorite]}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Tournées à venir */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">
                Tournées à venir
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/tournees')}
              >
                Voir tout
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingTournees.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  Aucune tournée planifiée
                </p>
              ) : (
                upcomingTournees.map((tournee) => (
                  <div 
                    key={tournee.id}
                    className="p-3 rounded-lg border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/tournees/${tournee.id}`)}
                  >
                    <p className="font-medium text-sm">{tournee.nom}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      <span className="text-xs text-slate-500">
                        {format(new Date(tournee.datePlanifiee), 'dd/MM/yyyy')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      <span className="text-xs text-slate-500">{tournee.commune}</span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Actions rapides */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {hasPermission('create') && (
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => navigate('/infractions/nouvelle')}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle infraction
                </Button>
              )}
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/tournees/nouvelle')}
              >
                <Route className="h-4 w-4 mr-2" />
                Planifier une tournée
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/carte')}
              >
                <MapPin className="h-4 w-4 mr-2" />
                Voir la carte
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
