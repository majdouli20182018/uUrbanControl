import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useInfraction } from '@/contexts/InfractionContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
  Calendar,
  MapPin,
  User,
  MoreHorizontal,
  Eye,
  Edit,
  Play,
  CheckCircle,
  X,
  Route,
  Trash2
} from 'lucide-react';
import type { TourneeStatus } from '@/types';

const COMMUNES = ['Commune A', 'Commune B', 'Commune C', 'Commune D'];
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const statusColors: Record<TourneeStatus, { bg: string; text: string; icon: React.ElementType }> = {
  planifiee: { bg: 'bg-blue-100', text: 'text-blue-700', icon: Calendar },
  en_cours: { bg: 'bg-amber-100', text: 'text-amber-700', icon: Play },
  terminee: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: CheckCircle },
  annulee: { bg: 'bg-red-100', text: 'text-red-700', icon: X }
};

const statusLabels: Record<TourneeStatus, string> = {
  planifiee: 'Planifiée',
  en_cours: 'En cours',
  terminee: 'Terminée',
  annulee: 'Annulée'
};

export function TourneesList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { tournees, updateTournee, deleteTournee } = useInfraction();
  const { hasPermission } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TourneeStatus | 'all'>('all');
  const [communeFilter, setCommuneFilter] = useState<string>('all');

  // Filtrer les tournées
  const filteredTournees = tournees.filter(tournee => {
    if (searchQuery && !tournee.nom.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== 'all' && tournee.statut !== statusFilter) return false;
    if (communeFilter !== 'all' && tournee.commune !== communeFilter) return false;
    return true;
  });

  // Démarrer une tournée
  const startTournee = async (id: string) => {
    await updateTournee(id, {
      statut: 'en_cours',
      dateDebut: new Date()
    });
  };

  // Terminer une tournée
  const endTournee = async (id: string) => {
    await updateTournee(id, {
      statut: 'terminee',
      dateFin: new Date()
    });
  };

  // Supprimer une tournée
  const handleDelete = async (id: string) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette tournée ?')) {
      await deleteTournee(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('tournee.title')}</h1>
          <p className="text-slate-500">
            {filteredTournees.length} tournée(s) trouvée(s)
          </p>
        </div>
        {hasPermission('create') && (
          <Button 
            onClick={() => navigate('/tournees/nouvelle')}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            {t('tournee.newTournee')}
          </Button>
        )}
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Rechercher une tournée..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as TourneeStatus | 'all')}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={communeFilter} onValueChange={setCommuneFilter}>
              <SelectTrigger className="w-[180px]">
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
        </CardContent>
      </Card>

      {/* Tableau */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Commune</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Infractions</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTournees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <Route className="h-12 w-12 text-slate-300 mx-auto mb-2" />
                      <p className="text-slate-500">Aucune tournée trouvée</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTournees.map((tournee) => {
                    const statusStyle = statusColors[tournee.statut];
                    const StatusIcon = statusStyle.icon;

                    return (
                      <TableRow key={tournee.id}>
                        <TableCell className="font-medium">{tournee.nom}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-slate-400" />
                            <span className="text-sm">
                              {format(new Date(tournee.datePlanifiee), 'dd/MM/yyyy')}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3 text-slate-400" />
                            <span className="text-sm">{tournee.agentNom}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-slate-400" />
                            <span className="text-sm">{tournee.commune}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="secondary"
                            className={cn(statusStyle.bg, statusStyle.text)}
                          >
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {statusLabels[tournee.statut]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {tournee.infractionsConstatees.length} constatée(s)
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {tournee.statut === 'planifiee' && hasPermission('update') && (
                              <Button
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700"
                                onClick={() => startTournee(tournee.id)}
                              >
                                <Play className="h-3 w-3 mr-1" />
                                Démarrer
                              </Button>
                            )}
                            {tournee.statut === 'en_cours' && hasPermission('update') && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => endTournee(tournee.id)}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Terminer
                              </Button>
                            )}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/tournees/${tournee.id}`);
                                }}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Voir les détails
                                </DropdownMenuItem>
                                {hasPermission('update') && (
                                  <DropdownMenuItem onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/tournees/${tournee.id}/modifier`);
                                  }}>
                                    <Edit className="h-4 w-4 mr-2" />
                                    Modifier
                                  </DropdownMenuItem>
                                )}
                                {tournee.statut === 'en_cours' && (
                                  <DropdownMenuItem onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/infractions/nouvelle?tournee=${tournee.id}`);
                                  }}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Ajouter une infraction
                                  </DropdownMenuItem>
                                )}
                                {hasPermission('delete') && (
                                  <DropdownMenuItem 
                                    className="text-red-600"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDelete(tournee.id);
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Supprimer
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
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
