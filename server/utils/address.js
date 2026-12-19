// Checks a Sri Lankan delivery address. Used by checkout and by saved addresses,
// so both accept exactly the same thing. Returns { address } or { error }.

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

const LIMITS = { label: 30, fullName: 60, line1: 120, city: 60 };

function readAddress(raw, { withLabel = false } = {}) {
  if (!raw || typeof raw !== 'object') raw = {}; // missing or not an object: "please fill in" below
  const address = {
    fullName: clean(raw.fullName),
    line1: clean(raw.line1),
    city: clean(raw.city),
    postalCode: clean(raw.postalCode),
    // Keep digits and a leading +, so "077 123 4567" becomes "0771234567"
    phone: clean(raw.phone).replace(/[\s-]/g, ''),
  };
  if (withLabel) address.label = clean(raw.label);

  if (!address.fullName || !address.line1 || !address.city) {
    return { error: 'Please fill in your name, address and city' };
  }
  for (const [field, max] of Object.entries(LIMITS)) {
    if (address[field] && address[field].length > max) {
      return { error: `That ${field === 'line1' ? 'address' : field === 'fullName' ? 'name' : field} is too long (${max} characters at most)` };
    }
  }
  if (!/^\d{5}$/.test(address.postalCode)) {
    return { error: 'Postal code must be 5 digits' };
  }
  if (!/^(\+94|0)\d{9}$/.test(address.phone)) {
    return { error: 'Enter a Sri Lankan phone number, e.g. 077 123 4567' };
  }
  return { address };
}

module.exports = { readAddress };
