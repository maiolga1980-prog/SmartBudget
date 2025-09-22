import { useTranslation } from 'react-i18next';
import { useGender, parseGenderedText } from './use-gender';

export function useGenderedTranslation() {
  const { t, i18n } = useTranslation();
  const { gender } = useGender();

  const gt = (key: string, options?: any): string => {
    const text = t(key, options);
    
    // Ensure we have a string
    const textString = typeof text === 'string' ? text : String(text);
    
    // Only apply gender parsing for Hebrew
    if (i18n.language === 'he') {
      return parseGenderedText(textString, gender);
    }
    
    return textString;
  };

  return { t: gt, i18n, gender };
}