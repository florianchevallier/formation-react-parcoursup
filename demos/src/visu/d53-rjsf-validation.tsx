import Form from '@rjsf/core'
import type { RJSFValidationError } from '@rjsf/utils'
import { useRef, useState } from 'react'
import source from '../demos/d53-rjsf-validation.tsx?raw'
import { schema, validator, verifier } from '../demos/d53-rjsf-validation'
import { CodeSource, ligneDe } from './CodeSource'

const MESSAGE = 'La fin doit suivre le début.'

interface Appel {
  debut?: string
  fin?: string
  erreurAjoutee: boolean
}

interface Trace extends Appel {
  erreursSchema: RJSFValidationError[]
}

const titres = (schema.properties ?? {}) as Record<string, { title?: string }>
const nomDe = (e: RJSFValidationError) => titres[(e.property ?? '').replace(/^\./, '')]?.title ?? e.property

export default function VisuValidation() {
  const [trace, setTrace] = useState<Trace | null>(null)
  const dernierAppel = useRef<Appel>({ erreurAjoutee: false })

  // Le vrai verifier de la démo, enveloppé pour noter ce qu'il a reçu et s'il a ajouté l'erreur
  const verifierTrace: typeof verifier = (donnees, erreurs, ...reste) => {
    const resultat = verifier(donnees, erreurs, ...reste)
    dernierAppel.current = { debut: donnees?.debut, fin: donnees?.fin, erreurAjoutee: resultat.fin?.__errors?.includes(MESSAGE) ?? false }
    return resultat
  }
  const noter = (erreurs: RJSFValidationError[]) =>
    setTrace({ ...dernierAppel.current, erreursSchema: erreurs.filter((e) => e.message !== MESSAGE) })

  const l = {
    format: ligneDe(source, 'customizeValidator({ customFormats'),
    debutFonction: ligneDe(source, 'const verifier'),
    condition: ligneDe(source, 'donnees.fin < donnees.debut'),
    retour: ligneDe(source, 'return erreurs'),
  }
  const lesDeux = trace?.debut && trace.fin

  return (
    <div className="visu">
      <div>
        <div className="carte">
          {/* Mêmes props que la démo ; customValidate pointe vers le verifier enveloppé */}
          <Form
            schema={schema}
            uiSchema={{ 'ui:submitButtonOptions': { submitText: 'Valider' } }}
            validator={validator}
            customValidate={verifierTrace}
            liveValidate="onChange"
            noHtml5Validate
            showErrorList={false}
            onChange={(e) => noter(e.errors)}
            onError={noter}
            onSubmit={() => noter([])}
          />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <p className="consigne">Saisissez un début, puis une fin plus tôt que le début : le code à droite montre quand la règle croisée s’exécute.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>AJV vérifie d’abord le schéma</strong>, un champ à la fois : présence, format date, format maison uai (ligne {l.format}).{' '}
                {trace.erreursSchema.length === 0 ? (
                  <small>Aucune erreur de schéma.</small>
                ) : (
                  <small>Erreurs : {trace.erreursSchema.map((e) => `${nomDe(e)} (${e.message})`).join(' ; ')}.</small>
                )}
              </div>
            </li>
            <li>
              <div>
                <strong>RJSF appelle ensuite verifier</strong> (ligne {l.debutFonction}) avec toutes les données :
                <code className="valeur">
                  debut : {trace.debut ?? 'vide'} · fin : {trace.fin ?? 'vide'}
                </code>
              </div>
            </li>
            <li>
              <div>
                <strong>La condition compare les deux champs</strong> (ligne {l.condition}).{' '}
                {!lesDeux
                  ? 'Une date manque : la règle ne s’applique pas.'
                  : trace.erreurAjoutee
                    ? `« ${trace.fin} » < « ${trace.debut} » est vrai : addError pose le message sur le champ fin.`
                    : `« ${trace.fin} » < « ${trace.debut} » est faux : pas d’erreur ajoutée.`}
              </div>
            </li>
            <li>
              <div>
                <strong>verifier renvoie l’objet d’erreurs</strong> (ligne {l.retour}). RJSF affiche chaque message sous son champ.
              </div>
            </li>
          </ol>
        )}
      </div>

      <CodeSource
        source={source}
        debut={ligneDe(source, '// Format maison')}
        reperes={trace ? { [l.format]: 1, [l.debutFonction]: 2, [l.condition]: 3, [l.retour]: 4 } : {}}
      />
    </div>
  )
}
