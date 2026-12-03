import { useParams } from 'react-router'

// TODO TP7 : remplacer cette page provisoire par le vrai formulaire (voir ENONCE.md), avec des fetch comme au TP5
// Palier 1 : deux useEffect, deux useState. fetch(`${URL_FORMATIONS}/${id}`) → setFormation(corps.data) ;
//            fetch(URL_SCHEMA) → setFormulaire(corps.data). « Chargement… » tant que l'un des deux manque,
//            puis <h1>Modifier « intitulé »</h1> et <FormationForm schema uiSchema formData onSubmit={() => {}} />.
// Palier 3 : enregistrer = PATCH sur `${URL_FORMATIONS}/${id}`, corps JSON.stringify({ data: formation }),
//            en-têtes Content-Type et Authorization: `Bearer ${jeton}` (useAuth().user?.access_token),
//            puis retour au détail : navigate('..', { relative: 'path' }).
// Palier 4 : si !reponse.ok, lire le corps et afficher <p role="alert">Enregistrement impossible : <message></p>.
// Bonus 2 : un bouton « Annuler » (type="button") qui revient au détail sans rien envoyer.
// URL_FORMATIONS = '/kinto/v1/buckets/catalogue/collections/formations/records'
// URL_SCHEMA = '/kinto/v1/buckets/catalogue/collections/schemas/records/formation'
export default function FormationEditionPage() {
  const { id } = useParams()
  return (
    <section>
      <h1>Modifier la formation {id}</h1>
      <p>TODO TP7 : le formulaire</p>
    </section>
  )
}
