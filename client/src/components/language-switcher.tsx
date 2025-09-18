import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
    console.log(`Changing language to: ${lng}, dir: ${dir}`);
    i18n.changeLanguage(lng);
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", lng);
    console.log(`Language changed. Current language: ${i18n.language}`);
  };

  useEffect(() => {
    const currentLang = languages.find(lang => lang.code === i18n.language);
    if (currentLang) {
      document.documentElement.setAttribute("dir", currentLang.dir);
      document.documentElement.setAttribute("lang", currentLang.code);
    }
  }, [i18n.language]);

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
          <SelectValue
            placeholder={currentLanguage?.label || "בחר שפה"}
          >
            <span className="text-sm font-medium">
              {currentLanguage?.short || "בחר שפה"}
            </span>
          </SelectValue>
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
