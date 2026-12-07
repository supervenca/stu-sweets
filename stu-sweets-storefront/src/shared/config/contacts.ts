// Bakery contacts shown in the footer (and later on the Contacts page).
// TODO: PLACEHOLDERS from the design — replace with the client's real data before launch.
// Opening hours text is translated: `footer.hours` in i18n/locales/*.ts.

const phone = '+359880000000' // TBU

export const CONTACTS = {
  //TBU
  email: 'hello@stusweets.bg',
  instagramHandle: '@stusweets',
  //TBU
  phoneDisplay: '+359 88 000 00 00',
  /** For tel: links — digits with the country code */
  phone,
  social: {
    instagram: 'https://www.instagram.com/stu.sweets/',
    //TBA
    telegram: '',
    whatsapp: `https://wa.me/${phone.replace(/\D/g, '')}`,
  },
}
