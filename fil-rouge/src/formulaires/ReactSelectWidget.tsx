import type { WidgetProps } from '@rjsf/utils'
import Select, { type MultiValue, type SingleValue } from 'react-select'

interface Option {
  value: unknown
  label: string
}

export function ReactSelectWidget(props: WidgetProps) {
  const { id, label, options, value, multiple, disabled, readonly, placeholder, rawErrors, onChange, onBlur } = props

  // RJSF donne les choix du schéma (enum) au format { value, label }, celui qu'attend react-select
  const choix: Option[] = (options.enumOptions ?? []).map((o) => ({ value: o.value, label: o.label }))

  // RJSF stocke des valeurs ; react-select veut les objets option correspondants
  let valeurs: unknown[] = [value]
  if (multiple) valeurs = value ?? []
  const selection = choix.filter((c) => valeurs.includes(c.value))

  let valeurSelect: Option[] | Option | null = selection[0] ?? null
  if (multiple) valeurSelect = selection

  // Bonus 2 : le lecteur d'écran annonce le champ en erreur
  const enErreur = rawErrors !== undefined && rawErrors.length > 0

  // Dans l'autre sens : react-select rend des options, RJSF attend la valeur (ou le tableau des valeurs)
  function changer(nouvelle: MultiValue<Option> | SingleValue<Option>) {
    if (multiple) {
      onChange((nouvelle as MultiValue<Option>).map((o) => o.value))
    } else {
      onChange((nouvelle as SingleValue<Option>)?.value)
    }
  }

  return (
    <Select<Option, boolean>
      inputId={id}
      aria-label={label}
      isMulti={multiple}
      options={choix}
      value={valeurSelect}
      isDisabled={disabled || readonly}
      placeholder={placeholder || 'Choisir…'} // bonus 1 : ui:placeholder du uiSchema
      aria-invalid={enErreur}
      noOptionsMessage={() => 'Aucun choix'}
      onChange={changer}
      onBlur={() => onBlur(id, value)}
    />
  )
}
