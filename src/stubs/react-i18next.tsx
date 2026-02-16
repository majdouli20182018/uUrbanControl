// Stub pour react-i18next
import React from 'react';

export const useTranslation = () => ({
  t: (key: string) => key,
  i18n: {
    language: 'fr',
    changeLanguage: (lang: string) => console.log('Change language to:', lang),
  },
});

export const initReactI18next = {
  type: '3rdParty',
  init: () => {},
};

export const I18nextProvider = ({ children }: { children: React.ReactNode }) => <>{children}</>;

export const Trans = ({ children }: { children: React.ReactNode }) => <>{children}</>;
