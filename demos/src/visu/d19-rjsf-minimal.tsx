import Form, { type IChangeEvent } from '@rjsf/core'
import type { RJSFValidationError } from '@rjsf/utils'
import { useState } from 'react'
import source from '../demos/d19-rjsf-minimal.tsx?raw'
import { schema, uiSchema, validator } from '../demos/d19-rjsf-minimal'
import { CodeSource, ligneDe } from './CodeSource'

type Donnees = Record<string, unknown>
type Trace =
  | { geste: 'saisie'; champ: string; donnees: Donnees; erreurs: RJSFValidationError[] }
  | { geste: 'envoi'; donnees: Donnees }
  | { geste: 'refus'; erreurs: RJSFValidationError[] }

const proprietes = (schema.properties ?? {}) as Record<string, { title?: string }>
const nomDe = (champ: string) => proprietes[champ]?.title ?? champ
// '.intitule' → 'intitule'
const champDe = (e: RJSFValidationError) => (e.property ?? '').replace(/^\./, '')
const json = (v: unknown) => JSON.stringify(v ?? {}, null, 1).replace(/\n\s*/g, ' ')

function Erreurs({ erreurs }: { erreurs: RJSFValidationError[] }) {
  if (erreurs.length === 0) return <small>Aucune erreur.</small>
  return erreurs.map((e, i) => (
    <p key={i}>
      · {nomDe(champDe(e))} : {e.message}
    </p>
  ))
}

export default function VisuRjsf() {
  const [resultat, setResultat] = useState<unknown>()
  const [trace, setTrace] = useState<Trace | null>(null)

  const l = {
    validateur: ligneDe(source, 'customizeValidator('),
    bouton: ligneDe(source, 'submitText'),
    live: ligneDe(source, 'liveValidate='),
    envoi: ligneDe(source, 'onSubmit='),
    resultat: ligneDe(source, 'resultat !== undefined'),
  }
  const ligneChamp = (champ: string) => ligneDe(source, `${champ}: {`)

  let reperes: Record<number, number> = {}
  if (trace?.geste === 'saisie') reperes = { [ligneChamp(trace.champ)]: 1, [l.live]: 3, [l.validateur]: 3 }
  if (trace?.geste === 'envoi') reperes = { [l.bouton]: 1, [l.validateur]: 2, [l.envoi]: 3, [l.resultat]: 3 }
  if (trace?.geste === 'refus') {
    reperes = { [l.bouton]: 1, [l.validateur]: 2 }
    for (const e of trace.erreurs) if (proprietes[champDe(e)]) reperes[ligneChamp(champDe(e))] = 2
  }

  return (
    <div className="visu">
      <div>
        <div className="carte">
          {/* Mêmes props que la démo, plus des rappels qui notent ce que RJSF fait */}
          <Form
            schema={schema}
            uiSchema={uiSchema}
            validator={validator}
            liveValidate="onChange"
            showErrorList={false}
            noHtml5Validate
            onChange={(e: IChangeEvent, id?: string) => {
              if (id) setTrace({ geste: 'saisie', champ: id.replace(/^root_/, ''), donnees: e.formData, erreurs: e.errors })
            }}
            onError={(erreurs) => setTrace({ geste: 'refus', erreurs })}
            onSubmit={({ formData }) => {
              setTrace({ geste: 'envoi', donnees: formData })
              setResultat(formData)
            }}
          />
          {resultat !== undefined && <pre>{JSON.stringify(resultat, null, 2)}</pre>}
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <p className="consigne">
            Aucun champ n’est écrit dans le JSX : RJSF les fabrique à partir de l’objet schema. Tapez dans un champ, puis cliquez sur « Créer ».
          </p>
        ) : trace.geste === 'saisie' ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Vous modifiez « {nomDe(trace.champ)} »</strong>. Ce champ vient de la ligne {ligneChamp(trace.champ)} du schéma.
              </div>
            </li>
            <li>
              <div>
                <strong>RJSF met à jour les données du formulaire</strong> (formData) :
                <code className="valeur">{json(trace.donnees)}</code>
              </div>
            </li>
            <li>
              <div>
                <strong>liveValidate="onChange"</strong> (ligne {l.live}) : à chaque saisie, le validateur AJV (ligne {l.validateur}) revérifie tout le formulaire.
                <Erreurs erreurs={trace.erreurs} />
              </div>
            </li>
          </ol>
        ) : trace.geste === 'envoi' ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Clic sur « Créer »</strong> : ce libellé vient du uiSchema (ligne {l.bouton}).
              </div>
            </li>
            <li>
              <div>
                <strong>AJV valide les données</strong> (ligne {l.validateur}) : aucune erreur.
              </div>
            </li>
            <li>
              <div>
                <strong>RJSF appelle onSubmit</strong> (ligne {l.envoi}) avec les données. La démo les range dans le state et les affiche (ligne {l.resultat}).
                <code className="valeur">{json(trace.donnees)}</code>
              </div>
            </li>
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Clic sur « Créer »</strong> : ce libellé vient du uiSchema (ligne {l.bouton}).
              </div>
            </li>
            <li>
              <div>
                <strong>AJV trouve {trace.erreurs.length} erreur(s)</strong> (ligne {l.validateur}). RJSF les affiche sous les champs et n’appelle pas onSubmit.
                <Erreurs erreurs={trace.erreurs} />
              </div>
            </li>
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, '// Le schéma JSON')} reperes={reperes} />
    </div>
  )
}
