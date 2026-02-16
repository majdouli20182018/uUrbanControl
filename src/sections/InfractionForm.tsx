import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useInfraction } from '@/contexts/InfractionContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  ArrowLeft,
  Save,
  AlertCircle,
  MapPin,
  User,
  FileText,
  Navigation
} from 'lucide-react';
import { 
  INFRACTION_TYPE_LABELS,
  PRIORITY_LABELS,
  BASE_LEGALE_LABELS,
  INFRACTION_ETAT_LABELS,
  ETAPE_INFRACTION_LABELS,
  CAIDATS,
  getAutoriteLocaleByCommune,
  type InfractionType,
  type Priority,
  type BaseLegale,
  type InfractionEtat,
  type EtapeInfraction
} from '@/types';
import { cn } from '@/lib/utils';

// Liste de toutes les communes
const COMMUNES = CAIDATS.flatMap(c => c.communes);

export function InfractionForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { createInfraction, updateInfraction, getInfractionById, generateNumeroConstat } = useInfraction();
  
  const isEditing = !!id;
  const existingInfraction = isEditing ? getInfractionById(id) : null;

  // États du formulaire
  const [formData, setFormData] = useState({
    // 1. Numéro du constat
    numeroConstat: '',
    // 2. Date et heure du contrôle
    dateConstat: new Date().toISOString().split('T')[0],
    heureConstat: new Date().toTimeString().slice(0, 5),
    // 3. Commune
    commune: '',
    // 4. Douar (optionnel)
    douar: '',
    // 5. Autorité locale
    autoriteLocale: '',
    // 6. Agent responsable (automatique)
    // 7. Nature de l'infraction
    natureInfraction: '',
    // 8. Adresse
    adresse: '',
    // 9. Base légale
    baseLegale: '' as BaseLegale | '',
    articleLoi: '',
    // 10. État de l'infraction
    etat: 'en_cours' as InfractionEtat,
    // 11. Priorité
    priorite: 'normale' as Priority,
    // 12. Étape de l'infraction
    etape: 'constatation' as EtapeInfraction,
    // 13. Localisation GPS
    latitude: '',
    longitude: '',
    // 14. Description détaillée
    description: '',
    // Type d'infraction
    typeInfraction: '' as InfractionType | '',
    // Contrevenant
    nomContrevenant: '',
    prenomContrevenant: '',
    cinContrevenant: '',
    adresseContrevenant: '',
    telephoneContrevenant: '',
    representant: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Charger les données existantes si en mode édition
  useEffect(() => {
    if (existingInfraction) {
      setFormData({
        numeroConstat: existingInfraction.numeroConstat,
        dateConstat: new Date(existingInfraction.dateConstat).toISOString().split('T')[0],
        heureConstat: existingInfraction.heureConstat,
        commune: existingInfraction.location.commune,
        douar: existingInfraction.location.douar || '',
        autoriteLocale: existingInfraction.autoriteLocale,
        natureInfraction: existingInfraction.natureInfraction,
        adresse: existingInfraction.adresse,
        baseLegale: existingInfraction.baseLegale,
        articleLoi: existingInfraction.articleLoi || '',
        etat: existingInfraction.etat,
        priorite: existingInfraction.priorite,
        etape: existingInfraction.etape,
        latitude: existingInfraction.gps.latitude.toString(),
        longitude: existingInfraction.gps.longitude.toString(),
        description: existingInfraction.description,
        typeInfraction: existingInfraction.typeInfraction,
        nomContrevenant: existingInfraction.contrevenant.nom,
        prenomContrevenant: existingInfraction.contrevenant.prenom || '',
        cinContrevenant: existingInfraction.contrevenant.cin || '',
        adresseContrevenant: existingInfraction.contrevenant.adresse || '',
        telephoneContrevenant: existingInfraction.contrevenant.telephone || '',
        representant: existingInfraction.contrevenant.representant || '',
      });
    } else {
      setFormData(prev => ({
        ...prev,
        numeroConstat: generateNumeroConstat()
      }));
    }
  }, [existingInfraction, generateNumeroConstat]);

  // Gérer les changements de champs
  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Effacer l'erreur du champ modifié
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Gérer le changement de commune (met à jour l'autorité locale)
  const handleCommuneChange = (commune: string) => {
    const autoriteLocale = getAutoriteLocaleByCommune(commune) || '';
    setFormData(prev => ({ 
      ...prev, 
      commune,
      autoriteLocale 
    }));
    if (errors.commune) {
      setErrors(prev => ({ ...prev, commune: '' }));
    }
  };

  // Récupérer la position GPS
  const getCurrentPosition = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          }));
        },
        (error) => {
          console.error('Erreur de géolocalisation:', error);
        }
      );
    }
  };

  // Valider le formulaire
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.commune) newErrors.commune = 'La commune est obligatoire';
    if (!formData.autoriteLocale) newErrors.autoriteLocale = 'L\'autorité locale est obligatoire';
    if (!formData.natureInfraction) newErrors.natureInfraction = 'La nature de l\'infraction est obligatoire';
    if (!formData.adresse) newErrors.adresse = 'L\'adresse est obligatoire';
    if (!formData.baseLegale) newErrors.baseLegale = 'La base légale est obligatoire';
    if (!formData.description) newErrors.description = 'La description est obligatoire';
    if (!formData.nomContrevenant) newErrors.nomContrevenant = 'Le nom du contrevenant est obligatoire';
    if (!formData.latitude || !formData.longitude) newErrors.gps = 'La localisation GPS est obligatoire';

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
      const infractionData = {
        numeroConstat: formData.numeroConstat,
        dateConstat: new Date(formData.dateConstat),
        heureConstat: formData.heureConstat,
        location: {
          commune: formData.commune,
          douar: formData.douar || undefined,
          province: 'Province X',
          parcelle: '',
          secteur: ''
        },
        autoriteLocale: formData.autoriteLocale,
        natureInfraction: formData.natureInfraction,
        adresse: formData.adresse,
        baseLegale: formData.baseLegale as BaseLegale,
        articleLoi: formData.articleLoi,
        etat: formData.etat,
        priorite: formData.priorite,
        etape: formData.etape,
        gps: {
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude)
        },
        description: formData.description,
        typeInfraction: formData.typeInfraction as InfractionType || 'autre',
        contrevenant: {
          nom: formData.nomContrevenant,
          prenom: formData.prenomContrevenant,
          cin: formData.cinContrevenant,
          adresse: formData.adresseContrevenant,
          telephone: formData.telephoneContrevenant,
          representant: formData.representant
        }
      };

      if (isEditing && id) {
        await updateInfraction(id, infractionData);
      } else {
        await createInfraction(infractionData);
      }

      navigate('/infractions');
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
        <Button variant="outline" size="icon" onClick={() => navigate('/infractions')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEditing ? 'Modifier l\'Infraction' : 'Nouvelle Infraction'}
          </h1>
          <p className="text-slate-500">
            {isEditing ? `Modification de ${formData.numeroConstat}` : `Nouveau constat: ${formData.numeroConstat}`}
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
        {/* Section Identification */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-emerald-600" />
              1. Identification du constat
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="numeroConstat">N° Constat</Label>
              <Input
                id="numeroConstat"
                value={formData.numeroConstat}
                disabled
                className="bg-slate-50"
              />
            </div>
            <div>
              <Label htmlFor="dateConstat">Date *</Label>
              <Input
                id="dateConstat"
                type="date"
                value={formData.dateConstat}
                onChange={(e) => handleChange('dateConstat', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="heureConstat">Heure *</Label>
              <Input
                id="heureConstat"
                type="time"
                value={formData.heureConstat}
                onChange={(e) => handleChange('heureConstat', e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Section Localisation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-emerald-600" />
              2. Localisation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="commune">3. Commune *</Label>
                <Select 
                  value={formData.commune} 
                  onValueChange={handleCommuneChange}
                >
                  <SelectTrigger className={cn(errors.commune && 'border-red-500')}>
                    <SelectValue placeholder="Sélectionner une commune" />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMUNES.map((commune) => (
                      <SelectItem key={commune} value={commune}>{commune}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.commune && <p className="text-sm text-red-500 mt-1">{errors.commune}</p>}
              </div>
              <div>
                <Label htmlFor="douar">4. Douar</Label>
                <Input
                  id="douar"
                  value={formData.douar}
                  onChange={(e) => handleChange('douar', e.target.value)}
                  placeholder="Nom du douar (optionnel)"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="autoriteLocale">5. Autorité locale *</Label>
                <Input
                  id="autoriteLocale"
                  value={formData.autoriteLocale}
                  disabled
                  className="bg-slate-50"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Automatiquement déterminé par la commune
                </p>
              </div>
              <div>
                <Label htmlFor="adresse">8. Adresse *</Label>
                <Input
                  id="adresse"
                  value={formData.adresse}
                  onChange={(e) => handleChange('adresse', e.target.value)}
                  placeholder="Rue, quartier, lieu-dit..."
                  className={cn(errors.adresse && 'border-red-500')}
                />
                {errors.adresse && <p className="text-sm text-red-500 mt-1">{errors.adresse}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section GPS */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Navigation className="h-5 w-5 text-emerald-600" />
              13. Localisation GPS
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="latitude">Latitude *</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => handleChange('latitude', e.target.value)}
                  placeholder="33.5731"
                  className={cn(errors.gps && 'border-red-500')}
                />
              </div>
              <div>
                <Label htmlFor="longitude">Longitude *</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => handleChange('longitude', e.target.value)}
                  placeholder="-7.5898"
                  className={cn(errors.gps && 'border-red-500')}
                />
              </div>
            </div>
            {errors.gps && <p className="text-sm text-red-500">{errors.gps}</p>}
            <Button 
              type="button" 
              variant="outline" 
              onClick={getCurrentPosition}
              className="w-full md:w-auto"
            >
              <Navigation className="h-4 w-4 mr-2" />
              Récupérer ma position
            </Button>
          </CardContent>
        </Card>

        {/* Section Infraction */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="h-5 w-5 text-emerald-600" />
              7, 9, 10, 11, 12, 14. Détails de l'infraction
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="natureInfraction">7. Nature de l'infraction *</Label>
                <Input
                  id="natureInfraction"
                  value={formData.natureInfraction}
                  onChange={(e) => handleChange('natureInfraction', e.target.value)}
                  placeholder="Brève description de l'infraction"
                  className={cn(errors.natureInfraction && 'border-red-500')}
                />
                {errors.natureInfraction && <p className="text-sm text-red-500 mt-1">{errors.natureInfraction}</p>}
              </div>
              <div>
                <Label htmlFor="typeInfraction">Type d'infraction</Label>
                <Select 
                  value={formData.typeInfraction} 
                  onValueChange={(v) => handleChange('typeInfraction', v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(INFRACTION_TYPE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="baseLegale">9. Base légale *</Label>
                <Select 
                  value={formData.baseLegale} 
                  onValueChange={(v) => handleChange('baseLegale', v)}
                >
                  <SelectTrigger className={cn(errors.baseLegale && 'border-red-500')}>
                    <SelectValue placeholder="Sélectionner une base légale" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(BASE_LEGALE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.baseLegale && <p className="text-sm text-red-500 mt-1">{errors.baseLegale}</p>}
              </div>
              <div>
                <Label htmlFor="articleLoi">Article de loi</Label>
                <Input
                  id="articleLoi"
                  value={formData.articleLoi}
                  onChange={(e) => handleChange('articleLoi', e.target.value)}
                  placeholder="Ex: Article 5"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="etat">10. État *</Label>
                <Select 
                  value={formData.etat} 
                  onValueChange={(v) => handleChange('etat', v as InfractionEtat)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(INFRACTION_ETAT_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="priorite">11. Priorité *</Label>
                <Select 
                  value={formData.priorite} 
                  onValueChange={(v) => handleChange('priorite', v as Priority)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="etape">12. Étape *</Label>
                <Select 
                  value={formData.etape} 
                  onValueChange={(v) => handleChange('etape', v as EtapeInfraction)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ETAPE_INFRACTION_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">14. Description détaillée *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Description complète de l'infraction constatée..."
                rows={4}
                className={cn(errors.description && 'border-red-500')}
              />
              {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Section Contrevenant */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5 text-emerald-600" />
              Contrevenant
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nomContrevenant">Nom / Raison sociale *</Label>
                <Input
                  id="nomContrevenant"
                  value={formData.nomContrevenant}
                  onChange={(e) => handleChange('nomContrevenant', e.target.value)}
                  placeholder="Nom du contrevenant ou raison sociale"
                  className={cn(errors.nomContrevenant && 'border-red-500')}
                />
                {errors.nomContrevenant && <p className="text-sm text-red-500 mt-1">{errors.nomContrevenant}</p>}
              </div>
              <div>
                <Label htmlFor="prenomContrevenant">Prénom</Label>
                <Input
                  id="prenomContrevenant"
                  value={formData.prenomContrevenant}
                  onChange={(e) => handleChange('prenomContrevenant', e.target.value)}
                  placeholder="Prénom (si personne physique)"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cinContrevenant">CIN</Label>
                <Input
                  id="cinContrevenant"
                  value={formData.cinContrevenant}
                  onChange={(e) => handleChange('cinContrevenant', e.target.value)}
                  placeholder="AB123456"
                />
              </div>
              <div>
                <Label htmlFor="telephoneContrevenant">Téléphone</Label>
                <Input
                  id="telephoneContrevenant"
                  value={formData.telephoneContrevenant}
                  onChange={(e) => handleChange('telephoneContrevenant', e.target.value)}
                  placeholder="06XX XX XX XX"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="adresseContrevenant">Adresse du contrevenant</Label>
              <Input
                id="adresseContrevenant"
                value={formData.adresseContrevenant}
                onChange={(e) => handleChange('adresseContrevenant', e.target.value)}
                placeholder="Adresse complète du contrevenant"
              />
            </div>
            <div>
              <Label htmlFor="representant">Représentant (si personne morale)</Label>
              <Input
                id="representant"
                value={formData.representant}
                onChange={(e) => handleChange('representant', e.target.value)}
                placeholder="Nom du représentant légal"
              />
            </div>
          </CardContent>
        </Card>

        {/* Boutons d'action */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/infractions')}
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
                {isEditing ? 'Enregistrer les modifications' : 'Créer l\'infraction'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
