import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInfraction } from '@/contexts/InfractionContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  FileText,
  Trash2,
  MapPin,
  Calendar,
  Navigation,
  X
} from 'lucide-react';
import { 
  INFRACTION_ETAT_LABELS,
  ETAPE_INFRACTION_LABELS,
  PRIORITY_LABELS,
  CAIDATS,
  type InfractionEtat,
  type EtapeInfraction,
  type Priority
} from '@/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

// Liste des communes
const COMMUNES = CAIDATS.flatMap(c => c.communes);

// Couleurs pour les états
const etatColors: Record<InfractionEtat, { bg: string; text: string }> = {
  en_cours: { bg: 'bg-blue-100', text: 'text-blue-700' },
  arret: { bg: 'bg-red-100', text: 'text-red-700' }
};

// Couleurs pour les étapes
const etapeColors: Record<EtapeInfraction, { bg: string; text: string }> = {
  constatation: { bg: 'bg-amber-100', text: 'text-amber-700' },
  notification: { bg: 'bg-purple-100', text: 'text-purple-700' },
  regularisation: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  demolition: { bg: 'bg-orange-100', text: 'text-orange-700' },
  decision_tribunal: { bg: 'bg-red-100', text: 'text-red-700' }
};

// Couleurs pour les priorités
const priorityColors: Record<Priority, { bg: string; text: string }> = {
  critique: { bg: 'bg-red-100', text: 'text-red-700' },
  haute: { bg: 'bg-orange-100', text: 'text-orange-700' },
  normale: { bg: 'bg-blue-100', text: 'text-blue-700' },
  basse: { bg: 'bg-slate-100', text: 'text-slate-700' }
};

export function InfractionsList() {
  const navigate = useNavigate();
  const { filterInfractions, deleteInfraction } = useInfraction();
  const { hasPermission } = useAuth();

  // États des filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [etatFilter, setEtatFilter] = useState<InfractionEtat | 'all'>('all');
  const [etapeFilter, setEtapeFilter] = useState<EtapeInfraction | 'all'>('all');
  const [communeFilter, setCommuneFilter] = useState<string>('all');
  const [autoriteFilter, setAutoriteFilter] = useState<string>('all');
  const [prioriteFilter, setPrioriteFilter] = useState<Priority | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);

  // Filtrer les infractions
  const filteredInfractions = useMemo(() => {
    return filterInfractions({
      searchQuery: searchQuery || undefined,
      etat: etatFilter === 'all' ? undefined : etatFilter,
      etape: etapeFilter === 'all' ? undefined : etapeFilter,
      commune: communeFilter === 'all' ? undefined : communeFilter,
      autoriteLocale: autoriteFilter === 'all' ? undefined : autoriteFilter,
      priorite: prioriteFilter === 'all' ? undefined : prioriteFilter,
    });
  }, [filterInfractions, searchQuery, etatFilter, etapeFilter, communeFilter, autoriteFilter, prioriteFilter]);

  // Supprimer une infraction
  const handleDelete = async (id: string) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette infraction ?')) {
      await deleteInfraction(id);
    }
  };

  // Réinitialiser les filtres
  const resetFilters = () => {
    setSearchQuery('');
    setEtatFilter('all');
    setEtapeFilter('all');
    setCommuneFilter('all');
    setAutoriteFilter('all');
    setPrioriteFilter('all');
  };

  const hasActiveFilters = searchQuery || etatFilter !== 'all' || etapeFilter !== 'all' || 
                          communeFilter !== 'all' || autoriteFilter !== 'all' || prioriteFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Gestion des Infractions
          </h1>
          <p className="text-slate-500">
            {filteredInfractions.length} infraction(s) trouvée(s)
          </p>
        </div>
        {hasPermission('create') && (
          <Button 
            onClick={() => navigate('/infractions/nouvelle')}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle Infraction
          </Button>
        )}
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4">
            {/* Barre de recherche */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Rechercher par N° constat, nature, contrevenant..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className={cn(showFilters && 'bg-slate-100')}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filtres
                {hasActiveFilters && (
                  <span className="ml-2 h-5 w-5 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center">
                    !
                  </span>
                )}
              </Button>
            </div>

            {/* Filtres avancés */}
            {showFilters && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-slate-200">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    État
                  </label>
                  <Select value={etatFilter} onValueChange={(v) => setEtatFilter(v as InfractionEtat | 'all')}>
                    <SelectTrigger>
                      <SelectValue placeholder="Tous les états" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les états</SelectItem>
                      {Object.entries(INFRACTION_ETAT_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    Étape
                  </label>
                  <Select value={etapeFilter} onValueChange={(v) => setEtapeFilter(v as EtapeInfraction | 'all')}>
                    <SelectTrigger>
                      <SelectValue placeholder="Toutes les étapes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les étapes</SelectItem>
                      {Object.entries(ETAPE_INFRACTION_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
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

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    Autorité locale
                  </label>
                  <Select value={autoriteFilter} onValueChange={setAutoriteFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Toutes les autorités" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les autorités</SelectItem>
                      {CAIDATS.map((caidat) => (
                        <SelectItem key={caidat.id} value={caidat.nom}>{caidat.nom}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    Priorité
                  </label>
                  <Select value={prioriteFilter} onValueChange={(v) => setPrioriteFilter(v as Priority | 'all')}>
                    <SelectTrigger>
                      <SelectValue placeholder="Toutes les priorités" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les priorités</SelectItem>
                      {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {hasActiveFilters && (
                  <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
                    <Button variant="ghost" size="sm" onClick={resetFilters}>
                      <X className="h-4 w-4 mr-1" />
                      Réinitialiser les filtres
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tableau des infractions */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">N° Constat</TableHead>
                  <TableHead className="whitespace-nowrap">Date/Heure</TableHead>
                  <TableHead className="whitespace-nowrap">Commune</TableHead>
                  <TableHead className="whitespace-nowrap">Douar</TableHead>
                  <TableHead className="whitespace-nowrap">Autorité locale</TableHead>
                  <TableHead className="whitespace-nowrap">Agent</TableHead>
                  <TableHead className="whitespace-nowrap">Nature</TableHead>
                  <TableHead className="whitespace-nowrap">État</TableHead>
                  <TableHead className="whitespace-nowrap">Priorité</TableHead>
                  <TableHead className="whitespace-nowrap">Étape</TableHead>
                  <TableHead className="whitespace-nowrap">GPS</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInfractions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="h-12 w-12 text-slate-300" />
                        <p className="text-slate-500">Aucune infraction trouvée</p>
                        {hasActiveFilters && (
                          <Button variant="link" onClick={resetFilters}>
                            Réinitialiser les filtres
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInfractions.map((infraction) => {
                    const etatStyle = etatColors[infraction.etat];
                    const etapeStyle = etapeColors[infraction.etape];
                    const priorityStyle = priorityColors[infraction.priorite];

                    return (
                      <TableRow 
                        key={infraction.id}
                        className="cursor-pointer hover:bg-slate-50"
                        onClick={() => navigate(`/infractions/${infraction.id}`)}
                      >
                        <TableCell className="font-medium whitespace-nowrap">
                          {infraction.numeroConstat}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-slate-400" />
                            <span className="text-sm">
                              {format(new Date(infraction.dateConstat), 'dd/MM/yyyy')} {infraction.heureConstat}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-slate-400" />
                            <span className="text-sm">{infraction.location.commune}</span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-slate-500">
                          {infraction.location.douar || '-'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm">
                          {infraction.autoriteLocale}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm">
                          {infraction.agentNom}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate text-sm" title={infraction.natureInfraction}>
                          {infraction.natureInfraction}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="secondary"
                            className={cn(etatStyle.bg, etatStyle.text, 'whitespace-nowrap')}
                          >
                            {INFRACTION_ETAT_LABELS[infraction.etat]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="secondary"
                            className={cn(priorityStyle.bg, priorityStyle.text, 'whitespace-nowrap')}
                          >
                            {PRIORITY_LABELS[infraction.priorite]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="secondary"
                            className={cn(etapeStyle.bg, etapeStyle.text, 'whitespace-nowrap')}
                          >
                            {ETAPE_INFRACTION_LABELS[infraction.etape]}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <Navigation className="h-3 w-3 text-slate-400" />
                            <span className="text-xs text-slate-500">
                              {infraction.gps.latitude.toFixed(4)}, {infraction.gps.longitude.toFixed(4)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/infractions/${infraction.id}`);
                              }}>
                                <Eye className="h-4 w-4 mr-2" />
                                Voir les détails
                              </DropdownMenuItem>
                              {hasPermission('update') && (
                                <DropdownMenuItem onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/infractions/${infraction.id}/modifier`);
                                }}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Modifier
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/infractions/${infraction.id}/pv`);
                              }}>
                                <FileText className="h-4 w-4 mr-2" />
                                Voir le PV
                              </DropdownMenuItem>
                              {hasPermission('delete') && (
                                <DropdownMenuItem 
                                  className="text-red-600"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(infraction.id);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Supprimer
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
