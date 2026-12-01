import Form from '@rjsf/core'
import type { RJSFSchema, UiSchema, WidgetProps } from '@rjsf/utils'
import { customizeValidator } from '@rjsf/validator-ajv8'
import localizeFr from 'ajv-i18n/localize/fr'
import DOMPurify from 'dompurify'
import { useEffect, useState } from 'react'
import Select from 'react-select'

export const titre = 'D20 · Schéma chargé depuis l’API, widget react-select, dompurify'
export const objectif = 'Savoir brancher un widget maison dans RJSF : il reçoit value et rend onChange(valeur), et remplacer SelectWidget change toutes les listes d’un coup.'

const validator = customizeValidator({}, localizeFr)

interface Option {
  value: unknown
  label: string
}

// Un widget RJSF reçoit la valeur et des callbacks ; il peut afficher n'importe quel composant
function ReactSelectWidget({ id, label, options, value, multiple, onChange }: WidgetProps) {
  const choix: Option[] = (options.enumOptions ?? []).map((o) => ({ value: o.value, label: o.label }))
  const valeurs: unknown[] = multiple ? (value ?? []) : [value]
  return (
    <Select<Option, boolean>
      inputId={id}
      aria-label={label}
      isMulti={multiple}
      options={choix}
      value={multiple ? choix.filter((c) => valeurs.includes(c.value)) : (choix.find((c) => c.value === value) ?? null)}
      onChange={(v) => onChange(Array.isArray(v) ? v.map((o: Option) => o.value) : (v as Option | null)?.value)}
    />
  )
}

interface SchemaKinto {
  schema: RJSFSchema
  uiSchema: UiSchema
}

export default function DemoWidget() {
  const [schema, setSchema] = useState<SchemaKinto>()
  const [description, setDescription] = useState('<p>Option <strong>SLAM</strong></p><img src=x onerror="alert(1)">')

  useEffect(() => {
    // Le formulaire n'est pas codé dans le front : il arrive de l'API (Kinto chez vous)
    fetch('/kinto/v1/buckets/catalogue/collections/schemas/records/formation')
      .then((r) => r.json())
      .then(({ data }) => setSchema(data))
  }, [])

  if (!schema) return <p>Chargement du schéma…</p>
  return (
    <>
      <div className="carte">
        <Form
          schema={schema.schema}
          uiSchema={schema.uiSchema}
          validator={validator}
          widgets={{ SelectWidget: ReactSelectWidget }}
          noHtml5Validate
          onChange={({ formData }) => setDescription(formData?.description ?? '')}
        />
      </div>
      <div className="carte">
        <p>Aperçu de la description, assainie par DOMPurify :</p>
        <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(description) }} />
      </div>
    </>
  )
}
