import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Users, TrendingUp, Heart, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'wouter';
import { useExpertContact } from '@/hooks/use-expert-contact';

export default function AboutExpert() {
  const { t } = useTranslation();
  const { contactViaEmail, contactViaWhatsApp } = useExpertContact();
  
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
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 text-center p-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center shrink-0">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
          </div>
          <CardTitle className="text-lg sm:text-xl md:text-2xl leading-tight">
            {t('expert.contact_title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 md:p-8 text-center">
          <p className="text-sm sm:text-base md:text-lg mb-6 text-muted-foreground">
            {t('expert.contact_subtitle')}
          </p>
          
          <div className="space-y-3 sm:space-y-4">
            <Button 
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium h-14 sm:h-16 text-sm sm:text-base md:text-lg px-4"
              onClick={contactViaWhatsApp}
              data-testid="button-contact-whatsapp"
            >
              <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 mr-2 rtl:mr-0 rtl:ml-2 shrink-0" />
              <span className="truncate">{t('expert.whatsapp_button')}</span>
            </Button>
            
            <Button 
              variant="outline"
              className="w-full border-2 border-green-600 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/20 font-medium h-14 sm:h-16 text-sm sm:text-base md:text-lg px-4"
              onClick={contactViaEmail}
              data-testid="button-contact-email"
            >
              <Phone className="w-5 h-5 sm:w-6 sm:h-6 mr-2 rtl:mr-0 rtl:ml-2 shrink-0" />
              <span className="truncate">{t('expert.email_button')}</span>
            </Button>
          </div>
          
          <div className="mt-6 sm:mt-8 pt-6 border-t flex justify-center">
            <Link to="/calculator">
              <Button variant="ghost" className="text-muted-foreground h-12">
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