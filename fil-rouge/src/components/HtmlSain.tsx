// TODO TP7 : afficher le HTML reçu, assaini (voir ENONCE.md)
// 1. Essayez d'abord <div dangerouslySetInnerHTML={{ __html: html }} /> et ouvrez la formation f2 : que se passe-t-il ?
// 2. Puis assainissez avant d'insérer : DOMPurify.sanitize(html) (import DOMPurify from 'dompurify').
// En attendant, le HTML s'affiche comme du texte : sans danger, mais illisible.
export function HtmlSain({ html }: { html: string }) {
  return <div>{html}</div>
}
