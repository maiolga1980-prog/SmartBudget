import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, UserCheck } from "lucide-react";
import { useGender, Gender } from "@/hooks/use-gender";

interface GenderSelectorProps {
  className?: string;
}

export function GenderSelector({ className }: GenderSelectorProps) {
  const { t, i18n } = useTranslation();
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
    <Card className={className}>
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="font-semibold text-sm">בחר/י מגדר לטקסט מותאם</h3>
            <p className="text-xs text-muted-foreground mt-1">
              הטקסט יותאם לפי הבחירה שלך
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant={gender === 'male' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleGenderSelect('male')}
              className="flex-1 relative"
              data-testid="button-gender-male"
            >
              <User className="w-3 h-3 mr-1" />
              זכר
              {gender === 'male' && (
                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 bg-green-500">
                  <UserCheck className="w-2 h-2" />
                </Badge>
              )}
            </Button>
            
            <Button
              variant={gender === 'female' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleGenderSelect('female')}
              className="flex-1 relative"
              data-testid="button-gender-female"
            >
              <User className="w-3 h-3 mr-1" />
              נקבה
              {gender === 'female' && (
                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 bg-green-500">
                  <UserCheck className="w-2 h-2" />
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}