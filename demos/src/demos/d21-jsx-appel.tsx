import { createElement } from 'react'

export const titre = 'D21 · JSX n’est qu’un appel de fonction'
export const objectif = 'Comprendre que le JSX n’est qu’un appel de fonction qui produit un objet, et qu’on peut y placer n’importe quelle expression JavaScript entre accolades.'

// Ce que l'on écrit…
const avecJsx = (
  <p className="carte">
    Bonjour <strong>Alexis</strong>
  </p>
)

// … et ce que le compilateur en fait (il appelle jsx() de react/jsx-runtime : même principe)
const sansJsx = createElement('p', { className: 'carte' }, 'Bonjour ',
  createElement('strong', null, 'Alexis'))

export default function DemoJsxAppel() {
  return (
    <>
      {avecJsx}
      {sansJsx}
      {/* Un élément React n'est qu'un objet : un type et des props */}
      <pre>{JSON.stringify({ type: avecJsx.type, props: Object.keys(avecJsx.props) })}</pre>
    </>
  )
}
