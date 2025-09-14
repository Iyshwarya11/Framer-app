import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import locale files
import en from '../locales/en.json';
import ta from '../locales/ta.json';
import kn from '../locales/kn.json';

const resources = {
  en: {
    translation: en,
  },
  ta: {
    translation: ta,
  },
  kn: {
    translation: kn,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
  });

export default i18n;
