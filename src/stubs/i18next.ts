// Stub pour i18next
const i18n = {
  use: () => i18n,
  init: () => Promise.resolve(),
  changeLanguage: () => Promise.resolve(),
  language: 'fr',
  languages: ['fr', 'ar'],
  t: (key: string) => key,
  on: () => {},
  off: () => {},
};

export default i18n;
export const use = () => i18n;
export const init = () => Promise.resolve();
