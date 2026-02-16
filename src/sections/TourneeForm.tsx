import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useInfraction } from '@/contexts/InfractionContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  Save,
  AlertCircle,
  Calendar,
  User,
  MapPin,
  Route
} from 'lucide-react';
import { COMMUNES } from '@/types';
import { cn } from '@/lib/utils';

// Liste des agents (mock)
const AGENTS = [
  { id: 'agent-1', nom: 'Ahmed Benali' },
  { id: 'agent-2', nom: 'Said El Amrani' },
  { id: 'agent-3', nom: 'Fatima Zahra' },
  { id: 'agent-4', nom: 'Karim Idrissi' },
];

export function TourneeForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { createTournee, updateTournee, getTourneeById } = useInfraction();
  const { user } = useAuth();
  
  const isEditing = !!id;
  const existingTournee = isEditing ? getTourneeById(id) : null;

  // États du formulaire
  const [formData, setFormData] = useState({
    nom: '',
    datePlanifiee: new Date().toISOString().split('T')[0],
    agentId: '',
    commune: '',
    secteur: '',
    objectifs: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Charger les données existantes si en mode édition
  useEffect(() => {
    if (existingTournee) {
      setFormData({
        nom: existingTournee.nom,
        datePlanifiee: new Date(existingTournee.datePlanifiee).toISOString().split('T')[0],
        agentId: existingTournee.agentId,
        commune: existingTournee.commune,
        secteur: existingTournee.secteur || '',
        objectifs: existingTournee.objectifs || ''
      });
    } else if (user) {
      // Pré-sélectionner l'agent connecté
      setFormData(prev => ({
        ...prev,
        agentId: user.id
      }));
    }
  }, [existingTournee, user]);

  // Gérer les changements de champs
  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Valider le formulaire
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.nom.trim()) newErrors.nom = 'Le nom est obligatoire';
    if (!formData.datePlanifiee) newErrors.datePlanifiee = 'La date est obligatoire';
    if (!formData.agentId) newErrors.agentId = 'L\'agent est obligatoire';
    if (!formData.commune) newErrors.commune = 'La commune est obligatoire';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Soumettre le formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const tourneeData = {
        nom: formData.nom,
        datePlanifiee: new Date(formData.datePlanifiee),
        agentId: formData.agentId,
        agentNom: AGENTS.find(a => a.id === formData.agentId)?.nom || '',
        commune: formData.commune,
        secteur: formData.secteur,
        objectifs: formData.objectifs
      };

      if (isEditing && id) {
        await updateTournee(id, tourneeData);
      } else {
        await createTournee(tourneeData);
      }

      navigate('/tournees');
    } catch (error) {
      setSubmitError('Une erreur est survenue lors de l\'enregistrement');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate('/tournees')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEditing ? 'Modifier la Tournée' : 'Nouvelle Tournée'}
          </h1>
          <p className="text-slate-500">
            {isEditing ? `Modification de ${existingTournee?.nom}` : 'Planifier une nouvelle tournée de contrôle'}
          </p>
        </div>
      </div>

      {submitError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section Informations générales */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Route className="h-5 w-5 text-emerald-600" />
              Informations générales
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="nom">Nom de la tournée *</Label>
              <Input
                id="nom"
                value={formData.nom}
                onChange={(e) => handleChange('nom', e.target.value)}
                placeholder="Ex: Tournée de contrôle - Secteur Nord"
                className={cn(errors.nom && 'border-red-500')}
              />
              {errors.nom && <p className="text-sm text-red-500 mt-1">{errors.nom}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="datePlanifiee">Date planifiée *</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    id="datePlanifiee"
                    type="date"
                    value={formData.datePlanifiee}
                    onChange={(e) => handleChange('datePlanifiee', e.target.value)}
                    className={cn('pl-10', errors.datePlanifiee && 'border-red-500')}
                  />
                </div>
                {errors.datePlanifiee && <p className="text-sm text-red-500 mt-1">{errors.datePlanifiee}</p>}
              </div>

              <div>
                <Label htmlFor="agentId">Agent responsable *</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 z-10" />
                  <Select 
                    value={formData.agentId} 
                    onValueChange={(v) => handleChange('agentId', v)}
                  >
                    <SelectTrigger className={cn('pl-10', errors.agentId && 'border-red-500')}>
                      <SelectValue placeholder="Sélectionner un agent" />
                    </SelectTrigger>
                    <SelectContent>
                      {AGENTS.map((agent) => (
                        <SelectItem key={agent.id} value={agent.id}>{agent.nom}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {errors.agentId && <p className="text-sm text-red-500 mt-1">{errors.agentId}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section Localisation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-emerald-600" />
              Localisation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="commune">Commune *</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 z-10" />
                  <Select 
                    value={formData.commune} 
                    onValueChange={(v) => handleChange('commune', v)}
                  >
                    <SelectTrigger className={cn('pl-10', errors.commune && 'border-red-500')}>
                      <SelectValue placeholder="Sélectionner une commune" />
                    </SelectTrigger>
                    <SelectContent>
                      {COMMUNES.map((commune) => (
                        <SelectItem key={commune} value={commune}>{commune}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {errors.commune && <p className="text-sm text-red-500 mt-1">{errors.commune}</p>}
              </div>

              <div>
                <Label htmlFor="secteur">Secteur (optionnel)</Label>
                <Input
                  id="secteur"
                  value={formData.secteur}
                  onChange={(e) => handleChange('secteur', e.target.value)}
                  placeholder="Ex: Centre-ville, Zone industrielle..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section Objectifs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="h-5 w-5 text-emerald-600" />
              Objectifs de la tournée
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="objectifs">Objectifs (optionnel)</Label>
              <Textarea
                id="objectifs"
                value={formData.objectifs}
                onChange={(e) => handleChange('objectifs', e.target.value)}
                placeholder="Décrivez les objectifs de cette tournée..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Boutons d'action */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/tournees')}
            disabled={isSubmitting}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Enregistrement...
              </span>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {isEditing ? 'Enregistrer les modifications' : 'Créer la tournée'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
