import { useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInfraction } from '@/contexts/InfractionContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  MapPin,
  Layers,
  Filter,
  Navigation,
  Maximize2,
  Minimize2,
  Download,
  Crosshair
} from 'lucide-react';
import { 
  INFRACTION_ETAT_LABELS,
  INFRACTION_TYPE_LABELS
} from '@/types';
import type { InfractionEtat, InfractionType } from '@/types';
import { cn } from '@/lib/utils';

const etatColors: Record<InfractionEtat, string> = {
  en_cours: '#3b82f6',
  arret: '#ef4444'
};

const typeIcons: Record<InfractionType, string> = {
  construction_sans_autorisation: '🏗️',
  non_conformite: '📋',
  depassement: '📏',
  modification_non_autorisee: '🔧',
  occupation_illegale: '🚫',
  violation_reglement: '⚠️',
  autre: '📄'
};

export function MapView() {
  const navigate = useNavigate();
  const { infractions } = useInfraction();
  const mapRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfractions, setShowInfractions] = useState(true);
  const [etatFilter, setEtatFilter] = useState<InfractionEtat | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<InfractionType | 'all'>('all');
  const [communeFilter, setCommuneFilter] = useState<string>('all');
  
  const communes = useMemo(() => {
    const allCommunes = infractions.map(i => i.location.commune);
    return [...new Set(allCommunes)];
  }, [infractions]);
  
  const markers = useMemo(() => {
    return infractions
      .filter(i => etatFilter === 'all' || i.etat === etatFilter)
      .filter(i => typeFilter === 'all' || i.typeInfraction === typeFilter)
      .filter(i => communeFilter === 'all' || i.location.commune === communeFilter)
      .map(i => ({
        id: i.id,
        latitude: i.gps.latitude,
        longitude: i.gps.longitude,
        title: i.numeroConstat,
        etat: i.etat,
        type: i.typeInfraction,
        commune: i.location.commune
      }));
  }, [infractions, etatFilter, typeFilter, communeFilter]);

  const stats = useMemo(() => {
    const byEtat: Record<string, number> = {};
    const byCommune: Record<string, number> = {};
    markers.forEach(m => {
      byEtat[m.etat] = (byEtat[m.etat] || 0) + 1;
      byCommune[m.commune] = (byCommune[m.commune] || 0) + 1;
    });
    return { byEtat, byCommune, total: markers.length };
  }, [markers]);

  const centerOnPosition = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => console.log('Position:', position.coords),
        (error) => console.error('Erreur:', error)
      );
    }
  };

  const exportGeoJSON = () => {
    const geojson = {
      type: 'FeatureCollection',
      features: markers.map(m => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [m.longitude, m.latitude] },
        properties: { id: m.id, title: m.title, etat: m.etat, type: m.type }
      }))
    };
    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `infractions_${new Date().toISOString().split('T')[0]}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cartographie</h1>
          <p className="text-slate-500">{markers.length} infraction(s) affichée(s)</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={centerOnPosition}>
            <Crosshair className="h-4 w-4 mr-2" />
            Position
          </Button>
          <Button variant="outline" onClick={exportGeoJSON}>
            <Download className="h-4 w-4 mr-2" />
            GeoJSON
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Layers className="h-4 w-4" />
                Couches
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Label htmlFor="showInfractions">Infractions</Label>
                <Switch id="showInfractions" checked={showInfractions} onCheckedChange={setShowInfractions} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Filter className="h-4 w-4" />
                Filtres
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs">État</Label>
                <Select value={etatFilter} onValueChange={(v) => setEtatFilter(v as InfractionEtat | 'all')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    {Object.entries(INFRACTION_ETAT_LABELS).map(([v, l]) => (
                      <SelectItem key={v} value={v}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Type</Label>
                <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as InfractionType | 'all')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    {Object.entries(INFRACTION_TYPE_LABELS).map(([v, l]) => (
                      <SelectItem key={v} value={v}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Commune</Label>
                <Select value={communeFilter} onValueChange={setCommuneFilter}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    {communes.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between"><span className="text-sm text-slate-500">Total</span><span className="font-medium">{stats.total}</span></div>
              {Object.entries(stats.byCommune).map(([c, n]) => (
                <div key={c} className="flex justify-between"><span className="text-sm text-slate-500">{c}</span><span className="font-medium">{n}</span></div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className={cn("lg:col-span-3", isFullscreen && "fixed inset-0 z-50")}>
          <CardHeader className="flex flex-row items-center justify-between py-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Carte
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setIsFullscreen(!isFullscreen)}>
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div ref={mapRef} className={cn("relative bg-slate-100", isFullscreen ? "h-[calc(100vh-80px)]" : "h-[600px]")}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 text-lg">Carte interactive</p>
                  <p className="text-slate-400 text-sm">{markers.length} marqueurs</p>
                </div>
              </div>
              {showInfractions && markers.length > 0 && (
                <div className="absolute inset-0 pointer-events-none">
                  {markers.slice(0, 10).map((m, i) => (
                    <div
                      key={m.id}
                      className="absolute pointer-events-auto cursor-pointer"
                      style={{ left: `${20 + (i % 5) * 15}%`, top: `${20 + Math.floor(i / 5) * 25}%` }}
                      onClick={() => navigate(`/infractions/${m.id}`)}
                    >
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white" style={{ backgroundColor: etatColors[m.etat] }}>
                        {typeIcons[m.type]}
                      </div>
                    </div>
                  ))}
                  {markers.length > 10 && (
                    <div className="absolute bg-slate-800 text-white px-3 py-1 rounded-full text-sm" style={{ left: '50%', top: '80%', transform: 'translate(-50%, -50%)' }}>
                      +{markers.length - 10}
                    </div>
                  )}
                </div>
              )}
              <div className="absolute bottom-4 right-4">
                <Button variant="secondary" size="icon" onClick={centerOnPosition}>
                  <Navigation className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
