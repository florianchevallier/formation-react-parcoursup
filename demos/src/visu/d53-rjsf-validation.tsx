import Form, { type IChangeEvent } from '@rjsf/core'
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
  // Le champ modifié, ou null pour un clic sur « Valider »
  champ: string | null
  envoye: boolean
  erreursSchema: RJSFValidationError[]
}

const titres = (schema.properties ?? {}) as Record<string, { title?: string; format?: string }>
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
  const noter = (champ: string | null, erreurs: RJSFValidationError[], envoye = false) =>
    setTrace({ ...dernierAppel.current, champ, envoye, erreursSchema: erreurs.filter((e) => e.message !== MESSAGE) })

  const l = {
    format: ligneDe(source, 'customizeValidator({ customFormats'),
    debutFonction: ligneDe(source, 'const verifier'),
    condition: ligneDe(source, 'donnees.fin < donnees.debut'),
    retour: ligneDe(source, 'return erreurs'),
    form: ligneDe(source, '<Form schema={schema}'),
  }
  const ligneChamp = (champ: string) => ligneDe(source, `${champ}: { type`)
  const lesDeux = trace?.debut && trace.fin
  const geste = trace ? (trace.champ ? ligneChamp(trace.champ) : l.form) : 0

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
            // Sans id, c'est le changement que RJSF émet au montage : pas un geste
            onChange={(e: IChangeEvent, id?: string) => id && noter(id.replace(/^root_/, ''), e.errors)}
            onError={(erreurs) => noter(null, erreurs)}
            onSubmit={() => noter(null, [], true)}
          />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <p className="consigne">Saisissez un début, puis une fin plus tôt que le début.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                {trace.champ ? (
                  <>
                    <strong>Vous modifiez « {titres[trace.champ]?.title} »</strong>, décrit ligne {geste} (format <code>{titres[trace.champ]?.format}</code>). liveValidate="onChange"
                    (ligne {l.form}) relance toute la validation.
                  </>
                ) : (
                  <>
                    <strong>Clic sur « Valider »</strong> (libellé du uiSchema, ligne {l.form}) : RJSF relance toute la validation.
                  </>
                )}
              </div>
            </li>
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
                {trace.champ === null && (trace.envoye ? ' Aucune erreur : la démo ne passe pas d’onSubmit, RJSF s’arrête là.' : ' Il reste des erreurs : le formulaire n’est pas envoyé.')}
              </div>
            </li>
          </ol>
        )}
      </div>

      <CodeSource
        source={source}
        debut={ligneDe(source, '// Format maison')}
        reperes={trace ? { [geste]: 1, [l.format]: 2, [l.debutFonction]: 3, [l.condition]: 4, [l.retour]: 5 } : {}}
      />
    </div>
  )
}
