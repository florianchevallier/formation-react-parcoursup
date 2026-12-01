import { useParams } from 'react-router'

// TODO TP7 : remplacer cette page provisoire par le vrai formulaire (voir ENONCE.md)
// 1. Charger EN PARALLÈLE la formation et le schéma 'formation' : useApi(), useChargement, Promise.all,
//    api.lireFormation(id, signal) et api.lireSchema('formation', signal). Gérer « chargement » et « erreur ».
// 2. Afficher <h1>Modifier « intitulé »</h1> puis <FormationForm schema uiSchema formData onSubmit />.
// 3. À l'envoi : api.modifierFormation(id, formation) dans une transition (useTransition),
//    puis retour au détail : navigate('..', { relative: 'path' }).
// 4. En cas d'échec : <p role="alert">Enregistrement impossible : <message></p>.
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
