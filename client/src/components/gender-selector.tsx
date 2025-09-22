import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, UserCheck } from "lucide-react";
import { useGender, type Gender } from "@/hooks/use-gender";

interface GenderSelectorProps {
  className?: string;
}

export function GenderSelector({ className }: GenderSelectorProps) {
  const { t, i18n } = useGenderedTranslation();
  const { gender, updateGender } = useGender();

  // Only show for Hebrew language
  if (i18n.language !== 'he') {
    return null;
  }

  const handleGenderSelect = (selectedGender: Gender) => {
    updateGender(selectedGender);
    // Force a re-render of the page to update translations
    window.location.reload();
  };

  return (
    <div className={`flex gap-1 ${className}`}>
      <Button
        variant={gender === 'male' ? 'default' : 'outline'}
        size="sm"
        onClick={() => handleGenderSelect('male')}
        className="h-8 px-2 text-xs"
        data-testid="button-gender-male"
      >
        ז׳
      </Button>
      
      <Button
        variant={gender === 'female' ? 'default' : 'outline'}
        size="sm" 
        onClick={() => handleGenderSelect('female')}
        className="h-8 px-2 text-xs"
        data-testid="button-gender-female"
      >
        נ׳
      </Button>
    </div>
  );
}