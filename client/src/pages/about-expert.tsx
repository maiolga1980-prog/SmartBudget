import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Users, TrendingUp, Heart, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'wouter';

export default function AboutExpert() {
  const { t } = useTranslation();
  
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl p-8 mb-8">
          <h1 className="text-4xl font-bold mb-4">
            היום אני כאן להוביל אותך לחופש כלכלי בזול וביעילות
          </h1>
          <p className="text-xl opacity-90">
            צור קשר ותתקרב למיליון הראשון שלך
          </p>
        </div>
      </div>

      {/* Personal Story */}
      <Card className="mb-8 border-2 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30">
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Heart className="w-6 h-6 text-red-500" />
            הסיפור שלי - למה אני כאן בשבילך
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <div className="space-y-6 text-lg leading-relaxed">
            <p>
              <strong>אני מתאמנת פיננסית כיום</strong> ועזרתי למאות אנשים להגיע לחופש כלכלי. 
              אבל הדרך שלי לא הייתה קלה...
            </p>
            
            <p>
              גם אני הייתי עם <strong>רדט פיננסי והלוואות</strong>. לא ידעתי איך לנהל כספים, 
              לא הבנתי מהלכים שצריך לעשות, והרגשתי לבד עם כל הבעיות הכלכליות.
            </p>
            
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-6">
              <p className="font-semibold text-amber-800 dark:text-amber-200">
                💡 <strong>לו מישהו היה מסביר לי על כך קודם - היום המצב היה שונה!</strong>
              </p>
            </div>
            
            <p>
              אחרי שנים של מאבק, למידה והתפתחות, הצלחתי לא רק לשפר את המצב שלי, 
              אלא גם לעזור למאות אנשים אחרים לעשות את אותו הדבר.
            </p>
            
            <p className="text-green-700 dark:text-green-300 font-semibold text-xl">
              היום אני כאן להעביר לך את כל הידע והניסיון שצברתי - 
              כדי שלא תעבור את אותם קשיים שעברתי.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Success Stories */}
      <Card className="mb-8 border-2 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30">
          <CardTitle className="flex items-center gap-2 text-2xl">
            <TrendingUp className="w-6 h-6 text-green-600" />
            הישגים ותוצאות
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-6 text-center">
              <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-bold text-2xl text-blue-600">200+</h3>
              <p className="text-blue-700 dark:text-blue-300">אנשים שעזרתי להם</p>
            </div>
            
            <div className="bg-green-50 dark:bg-green-950/30 rounded-lg p-6 text-center">
              <TrendingUp className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-bold text-2xl text-green-600">100%</h3>
              <p className="text-green-700 dark:text-green-300">מחויבות להצלחתך</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Section */}
      <Card className="border-2 shadow-xl bg-gradient-to-br from-card to-card/80">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30">
          <CardTitle className="flex items-center gap-2 text-2xl text-center justify-center">
            <MessageCircle className="w-6 h-6 text-green-600" />
            בואי נתחיל את המסע שלך לחופש כלכלי
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 text-center">
          <p className="text-lg mb-6">
            מוכנה לעזור לך להגשים את החלומות הכלכליים שלך
          </p>
          
          <div className="space-y-4">
            <Button 
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-4 text-lg"
              onClick={() => {
                const message = `שלום! ראיתי את המחשבון שלכם ואת הסיפור שלך. אני מעוניין/ת לקבל עזרה להגיע לחופש כלכלי. איך נתחיל?`;
                const phoneUrl = `https://wa.me/972528028352?text=${encodeURIComponent(message)}`;
                window.open(phoneUrl, '_blank');
              }}
              data-testid="button-contact-whatsapp"
            >
              <MessageCircle className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              שלחי הודעה בוואטסאפ - 0528028352
            </Button>
            
            <Button 
              variant="outline"
              className="w-full border-2 border-green-600 text-green-600 hover:bg-green-50 font-medium py-4 text-lg"
              onClick={() => {
                window.location.href = 'mailto:finolga10@gmail.com?subject=פנייה לייעוץ כלכלי&body=שלום! ראיתי את המחשבון שלכם ואת הסיפור שלך. אני מעוניין/ת לקבל עזרה להגיע לחופש כלכלי.';
              }}
              data-testid="button-contact-email"
            >
              <Phone className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              שלחי מייל - finolga10@gmail.com
            </Button>
          </div>
          
          <div className="mt-8 pt-6 border-t">
            <Link to="/calculator">
              <Button variant="ghost" className="text-muted-foreground">
                <ArrowRight className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 rotate-180 rtl:rotate-0" />
                חזרה למחשבון
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}