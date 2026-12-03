import { useParams } from 'react-router'

// TODO TP7 : remplacer cette page provisoire par le vrai formulaire (voir ENONCE.md), avec useApi() comme au TP5
// Palier 1 : const api = useApi(), deux useState, deux useEffect :
//            api.get<Formation>(`/formations/records/${id}`) → setFormation ;
//            api.get<SchemaFormulaire>('/schemas/records/formation') → setFormulaire.
//            « Chargement… » tant que l'un des deux manque, puis <h1>Modifier « intitulé »</h1>
//            et <FormationForm schema uiSchema formData onSubmit={() => {}} />.
// Palier 3 : async function enregistrer(modifiee) : await api.patch(`/formations/records/${id}`, modifiee)
//            (useApi y met le jeton), puis retour au détail : navigate('..', { relative: 'path' }).
// Palier 4 : try/catch autour : setErreur((e as Error).message),
//            et <p role="alert">Enregistrement impossible : {erreur}</p>.
// Bonus 2 : un bouton « Annuler » (type="button") qui revient au détail sans rien envoyer.
export default function FormationEditionPage() {
  const { id } = useParams()
  return (
    <section>
      <h1>Modifier la formation {id}</h1>
      <p>TODO TP7 : le formulaire</p>
    </section>
  )
}
