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
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            {t('expert.page_title')}
          </h1>
          <p className="text-lg md:text-xl opacity-90">
            {t('expert.page_subtitle')}
          </p>
        </div>
      </div>

      {/* Personal Story */}
      <Card className="mb-8 border-2 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-xl md:text-2xl">
            <Heart className="w-6 h-6 text-red-500" />
            {t('expert.story_title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 md:p-8">
          <div className="space-y-6 text-base md:text-lg leading-relaxed text-center">
            <p>
              <strong>{t('expert.story_intro').split('.')[0]}.</strong> {t('expert.story_intro').split('.').slice(1).join('.')}
            </p>
            
            <p className="text-start rtl:text-right ltr:text-left">
              {t('expert.story_struggle')}
            </p>
            
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-6">
              <p className="font-semibold text-amber-800 dark:text-amber-200">
                💡 <strong>{t('expert.story_insight')}</strong>
              </p>
            </div>
            
            <p className="text-start rtl:text-right ltr:text-left">
              {t('expert.story_transformation')}
            </p>
            
            <p className="text-green-700 dark:text-green-300 font-semibold text-lg md:text-xl">
              {t('expert.story_mission')}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Success Stories */}
      <Card className="mb-8 border-2 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-xl md:text-2xl">
            <TrendingUp className="w-6 h-6 text-green-600" />
            {t('expert.achievements_title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-6 text-center">
              <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-bold text-2xl text-blue-600">200+</h3>
              <p className="text-blue-700 dark:text-blue-300">{t('expert.people_helped')}</p>
            </div>
            
            <div className="bg-green-50 dark:bg-green-950/30 rounded-lg p-6 text-center">
              <TrendingUp className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-bold text-2xl text-green-600">100%</h3>
              <p className="text-green-700 dark:text-green-300">{t('expert.commitment')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Section */}
      <Card className="border-2 shadow-xl bg-gradient-to-br from-card to-card/80">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-xl md:text-2xl">
            <MessageCircle className="w-6 h-6 text-green-600" />
            {t('expert.contact_title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 md:p-8 text-center">
          <p className="text-base md:text-lg mb-6">
            {t('expert.contact_subtitle')}
          </p>
          
          <div className="space-y-4">
            <Button 
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-4 text-base md:text-lg"
              onClick={() => {
                const message = `שלום! ראיתי את המחשבון שלכם ואת הסיפור שלך. אני מעוניין/ת לקבל עזרה להגיע לחופש כלכלי. איך נתחיל?`;
                const phoneUrl = `https://wa.me/972528028352?text=${encodeURIComponent(message)}`;
                window.open(phoneUrl, '_blank');
              }}
              data-testid="button-contact-whatsapp"
            >
              <MessageCircle className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              {t('expert.whatsapp_button')}
            </Button>
            
            <Button 
              variant="outline"
              className="w-full border-2 border-green-600 text-green-600 hover:bg-green-50 font-medium py-4 text-base md:text-lg"
              onClick={() => {
                window.location.href = 'mailto:finolga10@gmail.com?subject=פנייה לייעוץ כלכלי&body=שלום! ראיתי את המחשבון שלכם ואת הסיפור שלך. אני מעוניין/ת לקבל עזרה להגיע לחופש כלכלי.';
              }}
              data-testid="button-contact-email"
            >
              <Phone className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              {t('expert.email_button')}
            </Button>
          </div>
          
          <div className="mt-8 pt-6 border-t">
            <Link to="/calculator">
              <Button variant="ghost" className="text-muted-foreground">
                <ArrowRight className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 rotate-180 rtl:rotate-0" />
                {t('expert.back_calculator')}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}