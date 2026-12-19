import { rules } from './validation.js'

// Same checks as server/utils/address.js
export const addressRules = {
  fullName: rules.required('full name'),
  line1: rules.required('address'),
  city: rules.required('city'),
  postalCode: rules.postalCode,
  phone: rules.phone,
}

export const emptyAddress = { label: '', fullName: '', line1: '', city: '', postalCode: '', phone: '' }

// The fields the server needs (drops _id and isDefault)
export const addressFields = ({ label = '', fullName, line1, city, postalCode, phone }) => ({
  label,
  fullName,
  line1,
  city,
  postalCode,
  phone,
})

// "0771234567" -> "077 123 4567" for showing a saved number
export function formatPhone(phone = '') {
  const m = phone.match(/^0(\d{2})(\d{3})(\d{4})$/)
  return m ? `0${m[1]} ${m[2]} ${m[3]}` : phone
}
