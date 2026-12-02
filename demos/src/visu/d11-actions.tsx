import { useState, type ChangeEvent, type FormEvent } from 'react'
import source from '../demos/d11-actions.tsx?raw'
import DemoActions from '../demos/d11-actions'
import { CodeSource, ligneDe } from './CodeSource'
import { montrer, useObserverDom } from './observer-dom'

interface Trace {
  // Une frappe dans le champ, avant tout envoi
  frappe?: boolean
  saisie: string
  debut: number
  // Vrai dès que le bouton a été vu désactivé : l'envoi a commencé
  occupe?: boolean
  // Rempli quand l'action a fini : ce que l'écran montre alors
  fin?: { ms: number; etat: { erreur?: string; message?: string }; champ: string }
}

export default function VisuActions() {
  const [trace, setTrace] = useState<Trace | null>(null)

  // Le formulaire part : on lit le FormData comme React va le passer à l'action
  function soumis(e: FormEvent<HTMLDivElement>) {
    const saisie = String(new FormData(e.target as HTMLFormElement).get('intitule') ?? '')
    setTrace({ saisie, debut: performance.now() })
  }

  // Une frappe : le champ n'a ni value ni onChange, aucune ligne de la démo ne s'exécute
  function frappe(e: ChangeEvent<HTMLDivElement>) {
    setTrace({ frappe: true, saisie: (e.target as unknown as HTMLInputElement).value, debut: performance.now() })
  }

  // Le bouton redevient actif : l'action a fini, on relève le nouvel état affiché et le contenu du champ
  const ref = useObserverDom<HTMLDivElement>((racine) => {
    if (!trace || trace.frappe || trace.fin) return
    if (racine.querySelector('button')?.disabled) {
      if (!trace.occupe) setTrace({ ...trace, occupe: true })
      return
    }
    if (!trace.occupe) return
    const erreur = racine.querySelector('.erreur')?.textContent
    const message = racine.querySelector('form p:not(.erreur)')?.textContent
    setTrace({
      ...trace,
      fin: {
        ms: Math.round(performance.now() - trace.debut),
        etat: erreur ? { erreur } : message ? { message } : {},
        champ: racine.querySelector('input')?.value ?? '',
      },
    })
  })

  const fin = trace?.fin
  const lignes = {
    form: ligneDe(source, '<form action={action}'),
    action: ligneDe(source, 'async function enregistrer'),
    bouton: ligneDe(source, "{pending ? 'Envoi…'"),
    retour: ligneDe(source, fin?.etat.erreur ? 'return { erreur' : 'return { message'),
    champ: ligneDe(source, '<input name="intitule"'),
  }
  const reperes = !trace
    ? {}
    : trace.frappe
      ? { [lignes.champ]: 1 }
      : fin
        ? { [lignes.form]: 1, [lignes.action]: 2, [lignes.retour]: 3, [lignes.champ]: 4 }
        : { [lignes.form]: 1, [lignes.action]: 2, [lignes.bouton]: 3 }

  return (
    <div className="visu">
      <div>
        <div ref={ref} onSubmitCapture={soumis} onChangeCapture={frappe}>
          <DemoActions />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <p className="consigne">Tapez « ab » puis cliquez sur Enregistrer.</p>
        ) : trace.frappe ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>La frappe ne passe pas par React</strong> : le champ (ligne {lignes.champ}) n’a ni <code>value</code> ni <code>onChange</code>,
                aucune ligne de la démo ne s’exécute. Le texte reste dans le champ du navigateur ; React le lira à l’envoi, par son <code>name</code>.
                <code className="valeur">intitule = {montrer(trace.saisie)}</code>
              </div>
            </li>
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le formulaire appelle action</strong> (ligne {lignes.form}). React rassemble les champs qui ont un <code>name</code> dans un
                FormData (un objet « nom du champ → valeur ») :
                <code className="valeur">intitule = {montrer(trace.saisie)}</code>
              </div>
            </li>
            <li>
              <div>
                <strong>React appelle enregistrer(état précédent, FormData)</strong> (ligne {lignes.action}).{' '}
                {fin ? `L’attente a duré ${fin.ms} ms.` : 'En attente…'} Pendant ce temps, <code>enCours</code> vaut true : le champ et le bouton sont
                désactivés, et useFormStatus donne <code>pending = true</code> au bouton : « Envoi… » (ligne {lignes.bouton}).
              </div>
            </li>
            {fin && (
              <>
                <li>
                  <div>
                    <strong>L’action renvoie le nouvel état</strong> (ligne {lignes.retour}). React le range dans <code>etat</code> et redessine le
                    formulaire.
                    <code className="valeur">etat = {montrer(fin.etat)}</code>
                  </div>
                </li>
                <li>
                  <div>
                    {fin.champ === trace.saisie ? (
                      <>
                        <strong>Le champ a gardé la saisie</strong> (ligne {lignes.champ}) : elle revient par <code>defaultValue</code> après la remise à
                        zéro.
                      </>
                    ) : (
                      <>
                        <strong>React vide le formulaire</strong> (ligne {lignes.champ}). L’action s’est terminée sans exception : pour React, l’envoi a
                        réussi, il remet les champs à zéro, même si l’état contient une erreur.
                        <code className="valeur">
                          champ avant : {montrer(trace.saisie)} · après : {montrer(fin.champ)}
                        </code>
                        <p>
                          <small>Pour garder la saisie : la renvoyer dans l’état et la remettre en defaultValue du champ.</small>
                        </p>
                      </>
                    )}
                  </div>
                </li>
              </>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'interface Etat')} reperes={reperes} />
    </div>
  )
}
