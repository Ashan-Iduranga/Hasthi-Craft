import FormField from './FormField.jsx'
import { formatPhone } from '../utils/address.js'

// The delivery address inputs, shared by checkout and the account page.
// Pass the field() helper from useForm. withLabel adds the "Home / Office" name.
export default function AddressFields({ field, withLabel = false }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {withLabel && (
        <FormField
          label="Name for this address"
          hint="Optional, e.g. Home, Office or Amma’s house"
          maxLength={30}
          className="sm:col-span-2"
          {...field('label')}
        />
      )}
      <FormField label="Full name" autoComplete="name" maxLength={60} required className="sm:col-span-2" {...field('fullName')} />
      <FormField
        label="Address"
        autoComplete="street-address"
        placeholder="No. 12, Temple Road"
        maxLength={120}
        required
        className="sm:col-span-2"
        {...field('line1')}
      />
      <FormField label="City" autoComplete="address-level2" placeholder="Kandy" maxLength={60} required {...field('city')} />
      <FormField
        label="Postal code"
        autoComplete="postal-code"
        inputMode="numeric"
        maxLength={5}
        placeholder="20000"
        required
        {...field('postalCode')}
      />
      <FormField
        label="Phone"
        type="tel"
        autoComplete="tel"
        placeholder="077 123 4567"
        hint="The courier calls this number before delivery."
        required
        className="sm:col-span-2"
        {...field('phone')}
      />
    </div>
  )
}

// A saved address as plain lines (name, street, city, phone)
export function AddressLines({ address }) {
  return (
    <>
      <span className="block">{address.fullName}</span>
      <span className="block">{address.line1}</span>
      <span className="block">
        {address.city} {address.postalCode}
      </span>
      <span className="block tabular-nums">{formatPhone(address.phone)}</span>
    </>
  )
}
