import DOMPurify from 'dompurify'

// Le HTML vient de la saisie des gestionnaires : on l'assainit avant de l'injecter.
export function HtmlSain({ html }: { html: string }) {
  return <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />
}
