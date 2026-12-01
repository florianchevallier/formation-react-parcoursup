export const titre = 'D2 · Anatomie d’un projet Vite'
export const objectif = 'Savoir ce que font npm run dev et npm run build, et comprendre qu’une variable VITE_ est publique dans le JavaScript livré au navigateur.'

// index.html charge /src/main.tsx (module ES) ; main.tsx monte <App /> dans #root.
// npm run dev = serveur Vite (pas de bundle en dev) ; npm run build = tsc -b (vérification) puis vite build (bundle).
export default function DemoVite() {
  return (
    <dl className="carte">
      <dt>import.meta.env.MODE</dt>
      <dd>{import.meta.env.MODE}</dd>
      <dt>import.meta.env.DEV</dt>
      <dd>{String(import.meta.env.DEV)}</dd>
      <dt>Variable personnalisée (préfixe VITE_ obligatoire)</dt>
      <dd>{import.meta.env.VITE_MESSAGE ?? 'non définie : créez demos/.env.local avec VITE_MESSAGE=bonjour'}</dd>
    </dl>
  )
}
