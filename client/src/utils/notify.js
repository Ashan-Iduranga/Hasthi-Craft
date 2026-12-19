import { toast } from 'sonner'

// Small pop-up notes ("Welcome back", "You've logged out").
// One place for the wording rules: short, plain, no exclamation marks.
// An id stops the same note from stacking when it fires twice in a row.
export const notify = {
  success: (message, options) => toast.success(message, options),
  error: (message, options) => toast.error(message, options),
  info: (message, options) => toast(message, options),
}

// "Kamala Silva" -> "Kamala"
export const firstName = (name = '') => name.trim().split(/\s+/)[0] || 'there'
