import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import { storage, STORAGE_KEYS } from '@/core/storage/storage';
import en from '@/core/i18n/locales/en.json';
import hi from '@/core/i18n/locales/hi.json';

const resources = {
  en: { translation: en },
  hi: { translation: hi },
};

export async function initI18n() {
  const savedLocale = await storage.getItem<string>(STORAGE_KEYS.locale);
  const deviceLocale = RNLocalize.getLocales()[0]?.languageCode ?? 'en';
  const locale = savedLocale ?? (deviceLocale === 'hi' ? 'hi' : 'en');

  await i18n.use(initReactI18next).init({
    resources,
    lng: locale,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });
}

export async function setLocale(locale: 'en' | 'hi') {
  await i18n.changeLanguage(locale);
  await storage.setItem(STORAGE_KEYS.locale, locale);
}

export default i18n;
