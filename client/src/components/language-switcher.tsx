import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  const languages = [
    { code: "he", label: "עב", dir: "rtl" },
    { code: "en", label: "EN", dir: "ltr" },
    { code: "ru", label: "РУ", dir: "ltr" },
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

  return (
    <div className="flex items-center space-x-2 rtl:space-x-reverse">
      <span className="text-sm text-muted-foreground" data-testid="text-language-label">
        {t('actions.change_language')}:
      </span>
      <div className="flex bg-muted rounded-lg p-1">
        {languages.map((lang) => (
          <Button
            key={lang.code}
            variant={i18n.language === lang.code ? "default" : "ghost"}
            size="sm"
            className={`px-3 py-1 text-xs font-medium h-auto ${
              i18n.language === lang.code
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground"
            }`}
            onClick={() => changeLanguage(lang.code, lang.dir)}
            data-testid={`button-language-${lang.code}`}
          >
            {lang.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
