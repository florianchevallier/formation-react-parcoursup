// Données de formation fictives : aucune donnée réelle.
export type Mode = 'initiale' | 'apprentissage'
export type TypeFormation = 'bts' | 'but' | 'licence-pro'

export interface Formation {
  id: string
  mode: Mode
  type: TypeFormation
  intitule: string
  etablissement: string
  ville: string
  places: number
  statut: 'brouillon' | 'publiee'
  motsCles: string[]
  description: string // HTML saisi par les gestionnaires : à assainir avant affichage
}

export const formationsInitiales: Formation[] = [
  { id: 'f1', mode: 'initiale', type: 'bts', intitule: 'BTS Services informatiques aux organisations', etablissement: 'Lycée des Remparts', ville: 'Toulouse', places: 32, statut: 'publiee', motsCles: ['réseau', 'développement'], description: '<p>Option <strong>SLAM</strong> ou SISR.</p>' },
  { id: 'f2', mode: 'apprentissage', type: 'bts', intitule: 'BTS Comptabilité et gestion', etablissement: 'CFA du Lauragais', ville: 'Castelnaudary', places: 18, statut: 'publiee', motsCles: ['gestion'], description: '<p>Rythme 2 semaines / 2 semaines.</p><img src="x" onerror="alert(\'xss\')">' },
  { id: 'f3', mode: 'initiale', type: 'but', intitule: 'BUT Informatique', etablissement: 'IUT Paul-Sabatier', ville: 'Toulouse', places: 120, statut: 'publiee', motsCles: ['développement', 'données'], description: '<p>Trois parcours dès la 2<sup>e</sup> année.</p>' },
  { id: 'f4', mode: 'apprentissage', type: 'but', intitule: 'BUT Génie électrique', etablissement: 'IUT de Tarbes', ville: 'Tarbes', places: 24, statut: 'brouillon', motsCles: ['énergie'], description: '<p>À compléter.</p>' },
  { id: 'f5', mode: 'initiale', type: 'licence-pro', intitule: 'Licence pro Métiers du numérique', etablissement: 'Université Jean-Jaurès', ville: 'Toulouse', places: 28, statut: 'publiee', motsCles: ['web', 'design'], description: '<p>Projet tutoré de 12 semaines.</p>' },
]

// Schéma JSON + uiSchema stockés dans Kinto, comme chez vous.
export const schemaFormation = {
  id: 'formation',
  schema: {
    type: 'object',
    required: ['intitule', 'etablissement', 'ville', 'places', 'statut'],
    properties: {
      intitule: { type: 'string', title: 'Intitulé', minLength: 5 },
      etablissement: { type: 'string', title: 'Établissement' },
      ville: { type: 'string', title: 'Ville' },
      places: { type: 'integer', title: 'Nombre de places', minimum: 1, maximum: 500 },
      statut: { type: 'string', title: 'Statut', enum: ['brouillon', 'publiee'] },
      motsCles: { type: 'array', title: 'Mots-clés', uniqueItems: true, items: { type: 'string', enum: ['réseau', 'développement', 'gestion', 'données', 'énergie', 'web', 'design'] } },
      description: { type: 'string', title: 'Description (HTML)' },
    },
  },
  uiSchema: {
    'ui:order': ['intitule', 'etablissement', 'ville', 'places', 'statut', 'motsCles', 'description'],
    statut: { 'ui:widget': 'radio', 'ui:enumNames': ['Brouillon', 'Publiée'] },
    motsCles: { 'ui:widget': 'select' },
    description: { 'ui:widget': 'textarea', 'ui:options': { rows: 4 } },
  },
}
