import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

const services = new Set(['Android App Development', 'Flutter App Development', 'Web Development', '3D Assets / UI Design', 'Other Inquiry']);
const typos = {
  'gmail.con': 'gmail.com', 'gmail.cmo': 'gmail.com', 'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gmail.co': 'gmail.com',
  'yahoo.con': 'yahoo.com', 'yaho.com': 'yahoo.com', 'outlook.con': 'outlook.com',
  'outlok.com': 'outlook.com', 'hotmail.con': 'hotmail.com', 'hotmial.com': 'hotmail.com'
};

export function validateEnquiry(data) {
  const errors = {};
  const name = data.name.trim();
  const email = data.email.trim();
  const message = data.message.trim();
  const code = data.countryCode.trim();
  const phone = data.phone.trim();
  if (!name || name.length > 120 || !/^[\p{L}][\p{L}\p{M}]*(?: +[\p{L}][\p{L}\p{M}]*)*$/u.test(name)) {
    errors.name = 'Enter your name using letters and spaces only.';
  }
  const [local, domain] = email.split('@');
  const domainValid = domain && domain.length <= 253 && domain.split('.').every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part)) && /\.[a-z]{2,63}$/i.test(domain);
  if (email.length > 254 || email.split('@').length !== 2 || !local || local.length > 64 || !/^[a-z0-9!#$%&'*+/=?^_\x60{|}~.-]+$/i.test(local) || /^\.|\.$|\.\./.test(local) || !domainValid) {
    errors.email = 'Enter a valid email address.';
  } else if (Object.hasOwn(typos, domain.toLowerCase())) {
    errors.email = 'Check your email domain. Did you mean ' + typos[domain.toLowerCase()] + '?';
  }
  if (!/^\+[1-9]\d{0,2}$/.test(code)) errors.countryCode = 'Enter a valid country calling code, such as +91.';
  let parsed;
  if (!errors.countryCode && /^[0-9 ()-]+$/.test(phone)) {
    parsed = parsePhoneNumberFromString(code + phone.replace(/\D/g, ''), { extract: false });
  }
  if (!parsed || !parsed.isValid() || '+' + parsed.countryCallingCode !== code || !['MOBILE', 'FIXED_LINE_OR_MOBILE'].includes(parsed.getType())) {
    errors.phone = 'Enter a valid mobile number for the selected country code.';
  }
  if (!services.has(data.service)) errors.service = 'Select a service.';
  if (!message || message.length > 4000) errors.message = 'Enter your project details.';
  return { errors, valid: Object.keys(errors).length === 0, name, email, message, mobileNumber: parsed?.number || '' };
}
