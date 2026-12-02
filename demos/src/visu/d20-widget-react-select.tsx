import Form, { type IChangeEvent } from '@rjsf/core'
import type { RJSFValidationError, WidgetProps } from '@rjsf/utils'
import { useEffect, useState } from 'react'
import source from '../demos/d20-widget-react-select.tsx?raw'
import { ReactSelectWidget, validator, type SchemaKinto } from '../demos/d20-widget-react-select'
import { CodeSource, ligneDe } from './CodeSource'

interface Widget {
  avant: unknown
  apres: unknown
}

type Trace =
  | { geste: 'saisie'; champ: string; donnees: Record<string, unknown> }
  | { geste: 'envoi'; erreurs: RJSFValidationError[] }

type Noter = (w: Widget) => void

// Le vrai widget de la démo, enveloppé pour noter la valeur reçue et celle rendue à RJSF
function WidgetTrace(props: WidgetProps) {
  const noter = (props.registry.formContext as { noter?: Noter } | undefined)?.noter
  return (
    <ReactSelectWidget
      {...props}
      onChange={(valeur) => {
        noter?.({ avant: props.value, apres: valeur })
        props.onChange(valeur)
      }}
    />
  )
}

const json = (v: unknown) => JSON.stringify(v ?? null)

export default function VisuWidget() {
  const [schema, setSchema] = useState<SchemaKinto>()
  const [statut, setStatut] = useState<number>()
  const [widget, setWidget] = useState<Widget | null>(null)
  const [trace, setTrace] = useState<Trace | null>(null)

  useEffect(() => {
    // Même requête que la démo, en notant le statut HTTP
    fetch('/kinto/v1/buckets/catalogue/collections/schemas/records/formation')
      .then((r) => {
        setStatut(r.status)
        return r.json()
      })
      .then(({ data }) => setSchema(data))
  }, [])

  const l = {
    validateur: ligneDe(source, 'customizeValidator('),
    requete: ligneDe(source, 'fetch('),
    reception: ligneDe(source, 'setSchema(data)'),
    entree: ligneDe(source, 'function ReactSelectWidget'),
    choix: ligneDe(source, 'options.enumOptions'),
    sortie: ligneDe(source, 'onChange={(v) =>'),
    schema: ligneDe(source, 'schema={schema.schema}'),
    uiSchema: ligneDe(source, 'uiSchema={{ ...schema.uiSchema'),
    valide: ligneDe(source, 'validator={validator}'),
    branchement: ligneDe(source, 'SelectWidget: ReactSelectWidget'),
  }
  const proprietes = (schema?.schema.properties ?? {}) as Record<string, { title?: string; type?: string }>
  const champs = Object.keys(proprietes)
  const ui = (schema?.uiSchema ?? {}) as Record<string, { 'ui:widget'?: string }>
  const nomDe = (champ: string) => proprietes[champ]?.title ?? champ

  const saisie = trace?.geste === 'saisie' ? trace : null
  const liste = saisie?.champ === 'motsCles' && widget
  const widgetUi = saisie ? ui[saisie.champ]?.['ui:widget'] : undefined

  let reperes: Record<number, number> = schema ? { [l.requete]: 1, [l.reception]: 1 } : {}
  if (liste) reperes = { [l.schema]: 1, [l.branchement]: 2, [l.entree]: 2, [l.choix]: 2, [l.sortie]: 3 }
  else if (saisie) reperes = { [l.schema]: 1, ...(widgetUi ? { [l.uiSchema]: 2 } : {}) }
  else if (trace?.geste === 'envoi') reperes = { [l.uiSchema]: 1, [l.valide]: 2, [l.validateur]: 2 }

  return (
    <div className="visu">
      <div>
        {!schema ? (
          <p>Chargement du schéma…</p>
        ) : (
          <div className="carte">
            {/* Mêmes props que la démo ; le widget est enveloppé, onChange et onError notent ce que RJSF fait */}
            <Form
              schema={schema.schema}
              uiSchema={{ ...schema.uiSchema, 'ui:submitButtonOptions': { submitText: 'Enregistrer' } }}
              validator={validator}
              widgets={{ SelectWidget: WidgetTrace }}
              noHtml5Validate
              formContext={{ noter: setWidget }}
              onChange={(e: IChangeEvent, id?: string) => {
                if (id) setTrace({ geste: 'saisie', champ: id.replace(/^root_/, ''), donnees: e.formData ?? {} })
              }}
              onError={(erreurs) => setTrace({ geste: 'envoi', erreurs })}
              onSubmit={() => setTrace({ geste: 'envoi', erreurs: [] })}
            />
          </div>
        )}

        <h2>Ce qui vient de se passer</h2>
        {schema && (
          <ol className="etapes" aria-live="polite">
            {!trace ? (
              <li>
                <div>
                  <strong>Le schéma arrive de l’API</strong> (lignes {l.requete} et {l.reception}) : réponse {statut}. Le formulaire n’est écrit nulle part dans le front. Le schéma décrit{' '}
                  {champs.length} champs : <code>{champs.join(', ')}</code>.
                </div>
              </li>
            ) : trace.geste === 'envoi' ? (
              <>
                <li>
                  <div>
                    <strong>Clic sur « Enregistrer »</strong> : ce libellé est ajouté au uiSchema reçu (ligne {l.uiSchema}).
                  </div>
                </li>
                <li>
                  <div>
                    {trace.erreurs.length === 0 ? (
                      <>
                        <strong>AJV valide les données</strong> (ligne {l.valide}) : aucune erreur. La démo ne passe pas d’onSubmit : RJSF s’arrête là.
                      </>
                    ) : (
                      <>
                        <strong>AJV trouve {trace.erreurs.length} erreur(s)</strong> (ligne {l.valide}, validateur créé ligne {l.validateur}). RJSF les affiche sous les champs.
                        {trace.erreurs.map((e, i) => (
                          <p key={i}>
                            · {nomDe((e.property ?? '').replace(/^\./, ''))} : {e.message}
                          </p>
                        ))}
                      </>
                    )}
                  </div>
                </li>
              </>
            ) : liste ? (
              <>
                <li>
                  <div>
                    <strong>« {nomDe(trace.champ)} » est une liste</strong> dans le schéma reçu (ligne {l.schema}) : un tableau de chaînes à choisir dans un enum.
                  </div>
                </li>
                <li>
                  <div>
                    <strong>Pour une liste, RJSF appelle SelectWidget</strong>, remplacé par ReactSelectWidget (ligne {l.branchement}). Le widget reçoit la valeur actuelle et les choix
                    déjà prêts dans options.enumOptions (ligne {l.choix}) :
                    <code className="valeur">value = {json(liste.avant)}</code>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>react-select donne des objets {'{ value, label }'}</strong> ; le widget ne rend à RJSF que les valeurs (ligne {l.sortie}). RJSF les range dans les
                    données, conformes au schéma (des chaînes, pas des objets) :
                    <code className="valeur">onChange({json(liste.apres)})</code>
                    <code className="valeur">motsCles = {json(trace.donnees.motsCles)}</code>
                  </div>
                </li>
              </>
            ) : (
              <>
                <li>
                  <div>
                    <strong>« {nomDe(trace.champ)} »</strong> est décrit dans le schéma reçu de l’API (ligne {l.schema}) : type <code>{proprietes[trace.champ]?.type}</code>.
                  </div>
                </li>
                <li>
                  <div>
                    {widgetUi ? (
                      <>
                        <strong>Le uiSchema reçu demande le widget « {widgetUi} »</strong> (ligne {l.uiSchema}) : RJSF prend son widget par défaut de ce nom. Seul SelectWidget est
                        remplacé.
                      </>
                    ) : (
                      <>
                        <strong>Aucun widget demandé</strong> : RJSF prend son champ par défaut pour ce type. Seul SelectWidget est remplacé.
                      </>
                    )}
                    <code className="valeur">
                      {trace.champ} = {json(trace.donnees[trace.champ])}
                    </code>
                  </div>
                </li>
              </>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'export const validator')} reperes={reperes} />
    </div>
  )
}
