import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  const languages = [
    { code: "he", label: "עברית", short: "HE", dir: "rtl" },
    { code: "en", label: "English", short: "EN", dir: "ltr" },
    { code: "ru", label: "Русский", short: "RU", dir: "ltr" },
  ];

  const changeLanguage = (lng: string, dir: string) => {
    i18n.changeLanguage(lng);
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", lng);
  };

  // Force Hebrew language on mount
  useEffect(() => {
    if (i18n.language !== 'he') {
      console.log('LanguageSwitcher: forcing Hebrew language');
      changeLanguage('he', 'rtl');
    } else {
      // Ensure the document attributes are set correctly
      document.documentElement.setAttribute("dir", "rtl");
      document.documentElement.setAttribute("lang", "he");
    }
  }, []);

  useEffect(() => {
    const currentLang = languages.find(lang => lang.code === i18n.language);
    if (currentLang) {
      document.documentElement.setAttribute("dir", currentLang.dir);
      document.documentElement.setAttribute("lang", currentLang.code);
    }
  }, [i18n.language, languages]);

  const currentLanguage = languages.find(lang => lang.code === i18n.language);

  return (
    <Select
      value={i18n.language}
      onValueChange={(value) => {
        const selectedLang = languages.find(lang => lang.code === value);
        if (selectedLang) {
          changeLanguage(selectedLang.code, selectedLang.dir);
        }
      }}
      data-testid="select-language"
    >
      <SelectTrigger className="w-[140px] h-9">
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">
            {currentLanguage?.short || "בחר שפה"}
          </span>
        </div>
      </SelectTrigger>
      <SelectContent className="bg-white dark:bg-gray-800 border border-border shadow-lg backdrop-blur-none opacity-100">
        {languages.map((lang) => (
          <SelectItem
            key={lang.code}
            value={lang.code}
            data-testid={`option-language-${lang.code}`}
          >
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                {lang.short}
              </span>
              <span>{lang.label}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
