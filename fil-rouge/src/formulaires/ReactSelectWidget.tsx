import type { WidgetProps } from '@rjsf/utils'

// TODO TP8 : un widget RJSF qui affiche react-select (import Select from 'react-select'), voir ENONCE.md
// - les choix : props.options.enumOptions, déjà au format { value, label }
// - la valeur : props.value (un tableau si props.multiple) ; retrouver les options choisies parmi les choix
// - inputId={props.id} et aria-label={props.label} (accessibilité, et c'est ce que cherchent les tests)
// - onChange : renvoyer à RJSF la valeur (ou le tableau des valeurs), jamais l'objet option de react-select
// - onBlur(props.id, props.value) ; isDisabled si props.disabled ou props.readonly
// Bonus 1 : placeholder = props.placeholder (rempli par ui:placeholder), « Choisir… » par défaut
// Bonus 2 : aria-invalid quand props.rawErrors n'est pas vide
export function ReactSelectWidget(props: WidgetProps) {
  void props
  return null
}
