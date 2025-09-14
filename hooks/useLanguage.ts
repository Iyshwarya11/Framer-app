import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { appSettingsStorage } from '@/lib/storage';

export type Language = 'en' | 'ta' | 'kn';

export const useLanguage = () => {
  const { i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  const [isLoading, setIsLoading] = useState(true);

  // Initialize language from storage
  useEffect(() => {
    const initializeLanguage = async () => {
      try {
        const settings = await appSettingsStorage.get();
        const savedLanguage = settings.language;
        
        if (savedLanguage && savedLanguage !== currentLanguage) {
          await i18n.changeLanguage(savedLanguage);
          setCurrentLanguage(savedLanguage);
        }
      } catch (error) {
        console.error('Error initializing language:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeLanguage();
  }, [i18n, currentLanguage]);

  // Change language
  const changeLanguage = async (language: Language) => {
    try {
      setIsLoading(true);
      await i18n.changeLanguage(language);
      setCurrentLanguage(language);
      await appSettingsStorage.update({ language });
    } catch (error) {
      console.error('Error changing language:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get language display name
  const getLanguageDisplayName = (language: Language): string => {
    const names = {
      en: 'English',
      ta: 'தமிழ்',
      kn: 'ಕನ್ನಡ',
    };
    return names[language];
  };

  // Get available languages
  const availableLanguages: { code: Language; name: string }[] = [
    { code: 'en', name: 'English' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'kn', name: 'ಕನ್ನಡ' },
  ];

  return {
    currentLanguage,
    changeLanguage,
    getLanguageDisplayName,
    availableLanguages,
    isLoading,
  };
};


