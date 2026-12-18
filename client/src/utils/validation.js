// Form checks shared by the login, register and checkout pages.
// Each returns an error message, or '' when the value is fine.

export const isEmail = (value) => /^\S+@\S+\.\S+$/.test(value.trim())

export const rules = {
  name: (v) => (v.trim() ? '' : 'Enter your name'),
  email: (v) => (!v.trim() ? 'Enter your email' : isEmail(v) ? '' : 'Enter an email like name@example.com'),
  password: (v) => (!v ? 'Enter your password' : ''),
  newPassword: (v) => (v.length >= 6 ? '' : 'Use at least 6 characters'),
  required: (label) => (v) => (v.trim() ? '' : `Enter your ${label}`),
  postalCode: (v) => (/^\d{5}$/.test(v.trim()) ? '' : 'Postal codes have 5 digits, e.g. 10350'),
  phone: (v) =>
    /^(\+94|0)\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a Sri Lankan number, e.g. 077 123 4567',
}

// Runs every rule; returns { field: message } for the fields that fail
export function validate(values, fieldRules) {
  const errors = {}
  for (const [field, rule] of Object.entries(fieldRules)) {
    const message = rule(values[field] ?? '', values)
    if (message) errors[field] = message
  }
  return errors
}
