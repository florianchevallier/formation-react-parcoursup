import { useState, type SyntheticEvent } from 'react'
import source from '../demos/d50-codes-http.tsx?raw'
import DemoCodesHttp, { reactions } from '../demos/d50-codes-http'
import { CodeSource, ligneDe } from './CodeSource'
import { useEspionFetch } from './espion-fetch'

interface Appel {
  code: number
  status?: number
  ok?: boolean
}

const L = {
  clic: ligneDe(source, 'appeler(Number(code))'),
  fetch: ligneDe(source, 'await fetch('),
  pasDException: ligneDe(source, 'fetch ne lève PAS'),
  corps: ligneDe(source, 'reponse.json().catch'),
  journal: ligneDe(source, 'const ligne ='),
  setJournal: ligneDe(source, 'setJournal((j)'),
  liste: ligneDe(source, '<li key={journal.length'),
}

export default function VisuCodesHttp() {
  const [appel, setAppel] = useState<Appel>()

  // Le texte du bouton cliqué est le code demandé
  const noter = (e: SyntheticEvent) => {
    const code = Number((e.target as Element).closest('button')?.textContent)
    if (code in reactions) setAppel({ code })
  }

  useEspionFetch((ev) => {
    if (ev.type === 'reponse') setAppel((a) => a && { ...a, status: ev.status, ok: ev.ok })
  })

  const ligneReaction = appel && ligneDe(source, `${appel.code}: '`)
  const reperes: Record<number, number> = !appel
    ? {}
    : appel.status === undefined
      ? { [L.clic]: 1, [L.fetch]: 1 }
      : { [L.clic]: 1, [L.fetch]: 1, [L.pasDException]: 2, [L.corps]: 2, [ligneReaction!]: 3, [L.journal]: 3, [L.setJournal]: 4, [L.liste]: 4 }

  return (
    <div className="visu">
      <div>
        <div onClickCapture={noter}>
          <DemoCodesHttp />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!appel ? (
          <p className="consigne">Cliquez 200, puis un code d’erreur.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle appeler({appel.code})</strong> (ligne {L.clic}) : fetch part (ligne {L.fetch}).
                <code className="valeur">GET /kinto/v1/demo/statut/{appel.code}</code>
              </div>
            </li>
            {appel.status !== undefined && (
              <>
                <li>
                  <div>
                    <strong>Le serveur répond {appel.status}</strong>, <code>reponse.ok</code> vaut {String(appel.ok)}.{' '}
                    {appel.ok
                      ? 'Tout va bien.'
                      : 'fetch ne lève pourtant aucune exception : la promesse réussit quand même (ligne ' + L.pasDException + ').'}{' '}
                    Le corps est lu ensuite (ligne {L.corps}), qu’il y ait une erreur ou non.
                  </div>
                </li>
                <li>
                  <div>
                    <strong>La réaction vient du tableau reactions</strong> (ligne {ligneReaction}), une décision d’équipe écrite une seule fois,
                    puis entre dans la ligne du journal (ligne {L.journal}) :<code className="valeur">{reactions[appel.code]}</code>
                  </div>
                </li>
                <li>
                  <div>
                    <strong>setJournal ajoute la ligne en tête du journal</strong> (ligne {L.setJournal}) : React redessine la liste (ligne{' '}
                    {L.liste}).
                  </div>
                </li>
              </>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'const reactions')} reperes={reperes} />
    </div>
  )
}
