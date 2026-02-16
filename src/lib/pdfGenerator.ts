import type { Infraction, ProcesVerbal } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// Générer le contenu HTML d'un PV
export function generatePVHTML(infraction: Infraction, pv: ProcesVerbal): string {
  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>PV ${pv.numeroPV}</title>
      <style>
        @page {
          size: A4;
          margin: 20mm;
        }
        body {
          font-family: 'Times New Roman', Times, serif;
          font-size: 12pt;
          line-height: 1.6;
          color: #000;
          max-width: 210mm;
          margin: 0 auto;
          padding: 20mm;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #000;
          padding-bottom: 20px;
        }
        .header h1 {
          font-size: 18pt;
          margin: 0 0 10px 0;
          text-transform: uppercase;
        }
        .header h2 {
          font-size: 14pt;
          margin: 0;
          font-weight: normal;
        }
        .pv-number {
          text-align: center;
          font-size: 16pt;
          font-weight: bold;
          margin: 20px 0;
          padding: 10px;
          border: 2px solid #000;
        }
        .section {
          margin-bottom: 20px;
        }
        .section-title {
          font-weight: bold;
          text-decoration: underline;
          margin-bottom: 10px;
        }
        .info-row {
          display: flex;
          margin-bottom: 8px;
        }
        .info-label {
          font-weight: bold;
          min-width: 200px;
        }
        .info-value {
          flex: 1;
        }
        .description {
          text-align: justify;
          margin: 15px 0;
          padding: 15px;
          border: 1px solid #ccc;
          background-color: #f9f9f9;
        }
        .signatures {
          margin-top: 50px;
          display: flex;
          justify-content: space-between;
        }
        .signature-block {
          text-align: center;
          width: 200px;
        }
        .signature-line {
          border-top: 1px solid #000;
          margin-top: 60px;
          padding-top: 5px;
        }
        .footer {
          margin-top: 40px;
          text-align: center;
          font-size: 10pt;
          border-top: 1px solid #ccc;
          padding-top: 10px;
        }
        .legal-reference {
          font-style: italic;
          margin: 15px 0;
          padding: 10px;
          border-left: 3px solid #000;
          background-color: #f5f5f5;
        }
        @media print {
          body {
            padding: 0;
          }
          .no-print {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>ROYAUME DU MAROC</h1>
        <h2>PROVINCE X</h2>
        <h2>SERVICE PROVINCIAL DU CONTRÔLE DE L'URBANISME</h2>
      </div>
      
      <div class="pv-number">
        PROCÈS-VERBAL DE CONSTAT N° ${pv.numeroPV}
      </div>
      
      <div class="section">
        <div class="section-title">I. IDENTIFICATION DU CONSTAT</div>
        <div class="info-row">
          <span class="info-label">Date du constat :</span>
          <span class="info-value">${format(infraction.dateConstat, 'dd MMMM yyyy', { locale: fr })}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Heure du constat :</span>
          <span class="info-value">${infraction.heureConstat}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Numéro de parcelle :</span>
          <span class="info-value">${infraction.location.parcelle || 'Non précisé'}</span>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">II. LOCALISATION</div>
        <div class="info-row">
          <span class="info-label">Commune :</span>
          <span class="info-value">${infraction.location.commune}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Province :</span>
          <span class="info-value">${infraction.location.province}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Adresse :</span>
          <span class="info-value">${infraction.location.adresse || 'Non précisée'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Secteur :</span>
          <span class="info-value">${infraction.location.secteur || 'Non précisé'}</span>
        </div>
        ${infraction.location.coordinates ? `
        <div class="info-row">
          <span class="info-label">Coordonnées GPS :</span>
          <span class="info-value">Lat: ${infraction.location.coordinates.latitude}, Lng: ${infraction.location.coordinates.longitude}</span>
        </div>
        ` : ''}
      </div>
      
      <div class="section">
        <div class="section-title">III. CONTREVENANT</div>
        <div class="info-row">
          <span class="info-label">Nom et prénom :</span>
          <span class="info-value">${infraction.contrevenant.prenom || ''} ${infraction.contrevenant.nom}</span>
        </div>
        ${infraction.contrevenant.cin ? `
        <div class="info-row">
          <span class="info-label">CIN :</span>
          <span class="info-value">${infraction.contrevenant.cin}</span>
        </div>
        ` : ''}
        ${infraction.contrevenant.representant ? `
        <div class="info-row">
          <span class="info-label">Représentant :</span>
          <span class="info-value">${infraction.contrevenant.representant}</span>
        </div>
        ` : ''}
        ${infraction.contrevenant.adresse ? `
        <div class="info-row">
          <span class="info-label">Adresse :</span>
          <span class="info-value">${infraction.contrevenant.adresse}</span>
        </div>
        ` : ''}
        ${infraction.contrevenant.telephone ? `
        <div class="info-row">
          <span class="info-label">Téléphone :</span>
          <span class="info-value">${infraction.contrevenant.telephone}</span>
        </div>
        ` : ''}
      </div>
      
      <div class="section">
        <div class="section-title">IV. DESCRIPTION DE L'INFRACTION</div>
        <div class="info-row">
          <span class="info-label">Type d'infraction :</span>
          <span class="info-value">${infraction.typeInfraction}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Nature de l'infraction :</span>
          <span class="info-value">${infraction.natureInfraction}</span>
        </div>
        <div class="description">
          <strong>Description détaillée :</strong><br>
          ${infraction.description}
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">V. BASE LÉGALE</div>
        <div class="legal-reference">
          <strong>Texte violé :</strong> ${infraction.baseLegale === 'loi_12_90' ? 'Loi 12-90 relative à l\'urbanisme' : infraction.baseLegale === 'loi_66_12' ? 'Loi 66-12 relative à la réglementation de l\'urbanisme et de la construction' : 'Texte réglementaire'}<br>
          <strong>Article :</strong> ${infraction.articleLoi || 'Non précisé'}
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">VI. CONSTAT</div>
        <p>
          Nous soussigné, <strong>${infraction.agentNom}</strong>, agent assermenté de contrôle de l'urbanisme,
          certifions avoir procédé au constat de l'infraction décrite ci-dessus.
        </p>
        <p>
          Ce constat a été établi en présence du contrevenant (ou de son représentant) qui a été informé de ses droits 
          et obligations, notamment du droit de présenter ses observations écrites dans un délai de quinze (15) jours 
          à compter de la notification du présent procès-verbal.
        </p>
        <p>
          Le contrevenant est informé qu'en cas de non-régularisation dans les délais impartis, des poursuites 
          administratives et/ou judiciaires pourront être engagées conformément à la législation en vigueur.
        </p>
      </div>
      
      <div class="signatures">
        <div class="signature-block">
          <div>Le Contrevenant</div>
          <div class="signature-line">(Signature précédée de la mention "Lu et approuvé")</div>
        </div>
        <div class="signature-block">
          <div>L'Agent de Contrôle</div>
          <div class="signature-line">${infraction.agentNom}</div>
        </div>
      </div>
      
      <div class="footer">
        <p>Document établi le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
        <p>Référence: ${infraction.id} | PV: ${pv.numeroPV}</p>
      </div>
      
      <div class="no-print" style="margin-top: 30px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 20px; font-size: 14px; cursor: pointer;">
          Imprimer le PV
        </button>
      </div>
    </body>
    </html>
  `;
}

// Ouvrir un PV dans une nouvelle fenêtre pour impression
export function openPVForPrint(infraction: Infraction, pv: ProcesVerbal): void {
  const html = generatePVHTML(infraction, pv);
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
  }
}

// Générer un rapport Excel/CSV
export function generateCSV(data: any[], filename: string): void {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(';'),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (value instanceof Date) return format(value, 'dd/MM/yyyy');
        return String(value).replace(/;/g, ',');
      }).join(';')
    )
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
  link.click();
}

// Générer un rapport statistique
export function generateStatsReport(stats: any): string {
  return `
RAPPORT STATISTIQUE - CONTRÔLE DE L'URBANISME
Province X - Généré le ${format(new Date(), 'dd MMMM yyyy', { locale: fr })}

========================================
RÉSUMÉ GÉNÉRAL
========================================

Total des infractions: ${stats.totalInfractions}
Taux de régularisation: ${stats.tauxRegularisation}%
Infractions critiques: ${stats.infractionsCritiques}
Infractions en cours: ${stats.infractionsEnCours}

========================================
RÉPARTITION PAR STATUT
========================================

${Object.entries(stats.infractionsParStatut)
  .map(([status, count]) => `- ${status}: ${count}`)
  .join('\n')}

========================================
RÉPARTITION PAR TYPE
========================================

${Object.entries(stats.infractionsParType)
  .map(([type, count]) => `- ${type}: ${count}`)
  .join('\n')}

========================================
RÉPARTITION PAR COMMUNE
========================================

${Object.entries(stats.infractionsParCommune)
  .map(([commune, count]) => `- ${commune}: ${count}`)
  .join('\n')}

========================================
ÉVOLUTION MENSUELLE
========================================

${stats.infractionsParMois
  .map((item: any) => `- ${item.mois}: ${item.count}`)
  .join('\n')}

========================================
Fin du rapport
  `;
}
