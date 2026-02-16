import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useInfraction } from '@/contexts/InfractionContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart3,
  PieChart,
  TrendingUp,
  MapPin,
  Download,
  FileText,
  CheckCircle,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { 
  ETAPE_INFRACTION_LABELS,
  INFRACTION_TYPE_LABELS
} from '@/types';
import type { EtapeInfraction, InfractionType } from '@/types';

const COMMUNES = ['Commune A', 'Commune B', 'Commune C', 'Commune D'];
import { generateCSV, generateStatsReport } from '@/lib/pdfGenerator';
// cn import removed - not used

// Couleurs pour les graphiques
const chartColors = [
  '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4', '#84cc16', '#f97316'
];

export function Statistics() {
  const { t } = useTranslation();
  const { infractions, stats, getStatsByCommune } = useInfraction();

  const [periodFilter, setPeriodFilter] = useState('all');
  const [communeFilter, setCommuneFilter] = useState('all');

  // Filtrer les infractions selon les critères
  const filteredInfractions = useMemo(() => {
    return infractions.filter(inf => {
      if (communeFilter !== 'all' && inf.location.commune !== communeFilter) return false;
      
      if (periodFilter !== 'all') {
        const now = new Date();
        const infDate = new Date(inf.dateConstat);
        const monthsDiff = (now.getFullYear() - infDate.getFullYear()) * 12 + 
                          (now.getMonth() - infDate.getMonth());
        
        if (periodFilter === 'month' && monthsDiff > 0) return false;
        if (periodFilter === 'quarter' && monthsDiff > 3) return false;
        if (periodFilter === 'year' && monthsDiff > 12) return false;
      }
      
      return true;
    });
  }, [infractions, periodFilter, communeFilter]);

  // Statistiques calculées
  const computedStats = useMemo(() => {
    const byEtape: Record<string, number> = {};
    const byType: Record<string, number> = {};
    const byCommune: Record<string, number> = {};
    const byMonth: Record<string, number> = {};
    
    filteredInfractions.forEach(inf => {
      byEtape[inf.etape] = (byEtape[inf.etape] || 0) + 1;
      byType[inf.typeInfraction] = (byType[inf.typeInfraction] || 0) + 1;
      byCommune[inf.location.commune] = (byCommune[inf.location.commune] || 0) + 1;
      
      const monthKey = new Date(inf.dateConstat).toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
      byMonth[monthKey] = (byMonth[monthKey] || 0) + 1;
    });

    const regularisees = byEtape['regularisation'] || 0;
    const total = filteredInfractions.length;
    const tauxRegularisation = total > 0 ? ((regularisees / total) * 100).toFixed(1) : '0';

    return { byEtape, byType, byCommune, byMonth, tauxRegularisation, total };
  }, [filteredInfractions]);

  // Exporter les données
  const exportData = () => {
    const data = filteredInfractions.map(inf => ({
      numeroConstat: inf.numeroConstat,
      dateConstat: inf.dateConstat.toISOString(),
      commune: inf.location.commune,
      type: INFRACTION_TYPE_LABELS[inf.typeInfraction],
      etape: ETAPE_INFRACTION_LABELS[inf.etape],
      priorite: inf.priorite,
      contrevenant: `${inf.contrevenant.prenom || ''} ${inf.contrevenant.nom}`,
      agent: inf.agentNom
    }));
    generateCSV(data, 'infractions_export');
  };

  // Exporter le rapport
  const exportReport = () => {
    const report = generateStatsReport({
      ...stats,
      totalInfractions: computedStats.total,
      infractionsParEtape: computedStats.byEtape as Record<EtapeInfraction, number>,
      infractionsParType: computedStats.byType as Record<InfractionType, number>,
      infractionsParCommune: computedStats.byCommune,
      tauxRegularisation: parseFloat(computedStats.tauxRegularisation)
    });
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport_statistiques_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Composant de barre de progression
  const ProgressBar = ({ 
    label, 
    value, 
    total, 
    color 
  }: { 
    label: string; 
    value: number; 
    total: number;
    color: string;
  }) => {
    const percentage = total > 0 ? (value / total) * 100 : 0;
    
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">{label}</span>
          <span className="font-medium">{value}</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all"
            style={{ width: `${percentage}%`, backgroundColor: color }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('common.statistics')}</h1>
          <p className="text-slate-500">
            Analyse et visualisation des données de contrôle
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={exportReport}>
            <FileText className="h-4 w-4 mr-2" />
            Rapport
          </Button>
        </div>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-slate-700 mb-1 block">
                Période
              </label>
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les périodes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les périodes</SelectItem>
                  <SelectItem value="month">Ce mois</SelectItem>
                  <SelectItem value="quarter">Ce trimestre</SelectItem>
                  <SelectItem value="year">Cette année</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-slate-700 mb-1 block">
                Commune
              </label>
              <Select value={communeFilter} onValueChange={setCommuneFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les communes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les communes</SelectItem>
                  {COMMUNES.map((commune) => (
                    <SelectItem key={commune} value={commune}>{commune}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total infractions</p>
                <p className="text-3xl font-bold">{computedStats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <BarChart3 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Taux de régularisation</p>
                <p className="text-3xl font-bold">{computedStats.tauxRegularisation}%</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <CheckCircle className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">En cours</p>
                <p className="text-3xl font-bold">{filteredInfractions.filter(i => i.etat === 'en_cours').length}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Critiques</p>
                <p className="text-3xl font-bold">
                  {filteredInfractions.filter(i => i.priorite === 'critique').length}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Graphiques détaillés */}
      <Tabs defaultValue="etape" className="space-y-4">
        <TabsList>
          <TabsTrigger value="etape" className="flex items-center gap-2">
            <PieChart className="h-4 w-4" />
            Par étape
          </TabsTrigger>
          <TabsTrigger value="type" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Par type
          </TabsTrigger>
          <TabsTrigger value="commune" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Par commune
          </TabsTrigger>
          <TabsTrigger value="evolution" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Évolution
          </TabsTrigger>
        </TabsList>

        <TabsContent value="etape">
          <Card>
            <CardHeader>
              <CardTitle>Répartition par étape</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(computedStats.byEtape)
                .sort(([,a], [,b]) => b - a)
                .map(([etape, count], index) => (
                  <ProgressBar
                    key={etape}
                    label={ETAPE_INFRACTION_LABELS[etape as EtapeInfraction]}
                    value={count}
                    total={computedStats.total}
                    color={chartColors[index % chartColors.length]}
                  />
                ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="type">
          <Card>
            <CardHeader>
              <CardTitle>Répartition par type d'infraction</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(computedStats.byType)
                .sort(([,a], [,b]) => b - a)
                .map(([type, count], index) => (
                  <ProgressBar
                    key={type}
                    label={INFRACTION_TYPE_LABELS[type as InfractionType]}
                    value={count}
                    total={computedStats.total}
                    color={chartColors[index % chartColors.length]}
                  />
                ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commune">
          <Card>
            <CardHeader>
              <CardTitle>Répartition par commune</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(computedStats.byCommune)
                .sort(([,a], [,b]) => b - a)
                .map(([commune, count], index) => (
                  <ProgressBar
                    key={commune}
                    label={commune}
                    value={count}
                    total={computedStats.total}
                    color={chartColors[index % chartColors.length]}
                  />
                ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="evolution">
          <Card>
            <CardHeader>
              <CardTitle>Évolution mensuelle</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2 h-64">
                {Object.entries(computedStats.byMonth)
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([month, count]) => {
                    const maxValue = Math.max(...Object.values(computedStats.byMonth));
                    const height = maxValue > 0 ? (count / maxValue) * 100 : 0;
                    
                    return (
                      <div key={month} className="flex-1 flex flex-col items-center gap-2">
                        <div 
                          className="w-full bg-emerald-500 rounded-t-md transition-all hover:bg-emerald-600"
                          style={{ height: `${height}%`, minHeight: '4px' }}
                          title={`${month}: ${count} infractions`}
                        />
                        <span className="text-xs text-slate-500 whitespace-nowrap">
                          {month}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Tableau récapitulatif */}
      <Card>
        <CardHeader>
          <CardTitle>Récapitulatif par commune</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-medium text-slate-700">Commune</th>
                  <th className="text-center py-3 px-4 font-medium text-slate-700">Total</th>
                  <th className="text-center py-3 px-4 font-medium text-slate-700">Constatées</th>
                  <th className="text-center py-3 px-4 font-medium text-slate-700">Notifiées</th>
                  <th className="text-center py-3 px-4 font-medium text-slate-700">En cours</th>
                  <th className="text-center py-3 px-4 font-medium text-slate-700">Régularisées</th>
                  <th className="text-center py-3 px-4 font-medium text-slate-700">Taux</th>
                </tr>
              </thead>
              <tbody>
                {getStatsByCommune().map((stat) => (
                  <tr key={stat.commune} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium">{stat.commune}</td>
                    <td className="text-center py-3 px-4">{stat.count}</td>
                    <td className="text-center py-3 px-4">
                      {infractions.filter(i => i.location.commune === stat.commune && i.etape === 'constatation').length}
                    </td>
                    <td className="text-center py-3 px-4">
                      {infractions.filter(i => i.location.commune === stat.commune && i.etape === 'notification').length}
                    </td>
                    <td className="text-center py-3 px-4">
                      {infractions.filter(i => i.location.commune === stat.commune && i.etat === 'en_cours').length}
                    </td>
                    <td className="text-center py-3 px-4">
                      {infractions.filter(i => i.location.commune === stat.commune && i.etape === 'regularisation').length}
                    </td>
                    <td className="text-center py-3 px-4">
                      <Badge variant={stat.regularisees / stat.count > 0.3 ? 'default' : 'secondary'}>
                        {((stat.regularisees / stat.count) * 100).toFixed(1)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
