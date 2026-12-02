import Form from '@rjsf/core'
import type { WidgetProps } from '@rjsf/utils'
import { useEffect, useState } from 'react'
import source from '../demos/d20-widget-react-select.tsx?raw'
import { ReactSelectWidget, validator, type SchemaKinto } from '../demos/d20-widget-react-select'
import { CodeSource, ligneDe } from './CodeSource'

interface Geste {
  champ: string
  avant: unknown
  apres: unknown
}

type Noter = (g: Geste) => void

// Le vrai widget de la démo, enveloppé pour noter la valeur reçue et celle rendue à RJSF
function WidgetTrace(props: WidgetProps) {
  const noter = (props.registry.formContext as { noter?: Noter } | undefined)?.noter
  return (
    <ReactSelectWidget
      {...props}
      onChange={(valeur) => {
        noter?.({ champ: props.label, avant: props.value, apres: valeur })
        props.onChange(valeur)
      }}
    />
  )
}

const json = (v: unknown) => JSON.stringify(v ?? null)

export default function VisuWidget() {
  const [schema, setSchema] = useState<SchemaKinto>()
  const [statut, setStatut] = useState<number>()
  const [geste, setGeste] = useState<Geste | null>(null)
  const [donnees, setDonnees] = useState<Record<string, unknown>>({})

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
    requete: ligneDe(source, 'fetch('),
    reception: ligneDe(source, 'setSchema(data)'),
    entree: ligneDe(source, 'function ReactSelectWidget'),
    choix: ligneDe(source, 'options.enumOptions'),
    sortie: ligneDe(source, 'onChange={(v) =>'),
    branchement: ligneDe(source, 'SelectWidget: ReactSelectWidget'),
  }
  const champs = Object.keys(schema?.schema.properties ?? {})

  const reperes: Record<number, number> = schema ? { [l.requete]: 1, [l.reception]: 1 } : {}
  if (geste) Object.assign(reperes, { [l.branchement]: 2, [l.entree]: 2, [l.choix]: 2, [l.sortie]: 3 })

  return (
    <div className="visu">
      <div>
        {!schema ? (
          <p>Chargement du schéma…</p>
        ) : (
          <div className="carte">
            {/* Mêmes props que la démo ; le widget est enveloppé pour suivre ses appels */}
            <Form
              schema={schema.schema}
              uiSchema={{ ...schema.uiSchema, 'ui:submitButtonOptions': { submitText: 'Enregistrer' } }}
              validator={validator}
              widgets={{ SelectWidget: WidgetTrace }}
              noHtml5Validate
              formContext={{ noter: setGeste }}
              onChange={({ formData }) => setDonnees(formData ?? {})}
            />
          </div>
        )}

        <h2>Ce qui vient de se passer</h2>
        {!schema ? (
          <p className="consigne">Le formulaire attend son schéma…</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le schéma arrive de l’API</strong> (ligne {l.requete}) : réponse {statut}. Le formulaire n’est écrit nulle part dans le front. Le schéma décrit {champs.length} champs : <code>{champs.join(', ')}</code>.
              </div>
            </li>
            {!geste ? (
              <li>
                <div>
                  <span className="consigne">Choisissez des mots-clés dans la liste : la suite s’affiche ici.</span>
                </div>
              </li>
            ) : (
              <>
                <li>
                  <div>
                    <strong>Pour une liste, RJSF appelle SelectWidget</strong>, remplacé par ReactSelectWidget (ligne {l.branchement}). Le widget reçoit la valeur actuelle de « {geste.champ} » et les choix déjà prêts dans options.enumOptions (ligne {l.choix}) :
                    <code className="valeur">value = {json(geste.avant)}</code>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>react-select donne des objets {'{ value, label }'}</strong> ; le widget ne rend à RJSF que les valeurs (ligne {l.sortie}) :
                    <code className="valeur">onChange({json(geste.apres)})</code>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>RJSF range la valeur dans les données</strong>, conformes au schéma (des chaînes, pas des objets) :
                    <code className="valeur">motsCles = {json(donnees.motsCles)}</code>
                  </div>
                </li>
              </>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, '// Un widget RJSF')} reperes={reperes} />
    </div>
  )
}
