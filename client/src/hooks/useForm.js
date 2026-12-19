import { useState } from 'react'
import { validate } from '../utils/validation.js'

// Keeps form values and errors. A field's error shows after the user leaves
// the field (blur) or presses submit, not while they are still typing.
export default function useForm(initialValues, fieldRules) {
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const errors = validate(values, fieldRules)
  const visibleError = (field) => (touched[field] || submitted ? errors[field] : undefined)

  // Props to spread onto a FormField: <FormField {...field('email')} />
  function field(name) {
    return {
      name,
      value: values[name],
      error: visibleError(name),
      onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })),
      onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
    }
  }

  // Call on submit. Returns true when every field is valid; otherwise moves
  // focus to the first field with a problem.
  function checkAll(form) {
    setSubmitted(true)
    const firstBad = Object.keys(fieldRules).find((name) => errors[name])
    if (firstBad) {
      // A group of radio buttons comes back as a list: focus its first button
      const target = form?.elements.namedItem(firstBad)
      ;(target instanceof RadioNodeList ? target[0] : target)?.focus()
      return false
    }
    return true
  }

  // Replace all values at once (e.g. picking a saved address) and hide old errors
  function reset(nextValues) {
    setValues(nextValues)
    setTouched({})
    setSubmitted(false)
  }

  return { values, field, checkAll, reset }
}
