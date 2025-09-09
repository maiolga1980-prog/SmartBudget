export interface PopularGoal {
  id: string;
  name: {
    he: string;
    en: string;
    ru: string;
  };
  description: {
    he: string;
    en: string;
    ru: string;
  };
  category: string;
  imageUrl: string;
  linkUrl?: string;
  linkTitle?: {
    he: string;
    en: string;
    ru: string;
  };
  suggestedAmount: number;
  priority: 'high' | 'medium' | 'low';
}

export const popularGoals: PopularGoal[] = [
  {
    id: 'new-car',
    name: {
      he: 'רכב חדש',
      en: 'New Car',
      ru: 'Новая машина'
    },
    description: {
      he: 'רכישת רכב חדש לנוחות ובטיחות',
      en: 'Purchase a new car for comfort and safety',
      ru: 'Покупка новой машины для комфорта и безопасности'
    },
    category: 'transportation',
    imageUrl: '/api/placeholder/400/300?text=🚗+New+Car',
    linkUrl: 'https://www.cars.co.il',
    linkTitle: {
      he: 'רכבים למכירה',
      en: 'Cars for Sale',
      ru: 'Машины на продажу'
    },
    suggestedAmount: 150000,
    priority: 'high'
  },
  {
    id: 'europe-vacation',
    name: {
      he: 'חופשה באירופה',
      en: 'Europe Vacation',
      ru: 'Отпуск в Европе'
    },
    description: {
      he: 'טיול של שבועיים באירופה - לונדון, פריז, רומא',
      en: 'Two-week trip to Europe - London, Paris, Rome',
      ru: 'Двухнедельная поездка в Европу - Лондон, Париж, Рим'
    },
    category: 'travel',
    imageUrl: '/api/placeholder/400/300?text=✈️+Europe+Trip',
    linkUrl: 'https://www.booking.com',
    linkTitle: {
      he: 'הזמנת מלונות',
      en: 'Hotel Booking',
      ru: 'Бронирование отелей'
    },
    suggestedAmount: 25000,
    priority: 'medium'
  },
  {
    id: 'macbook-pro',
    name: {
      he: 'מחשב נייד מקבוק פרו',
      en: 'MacBook Pro',
      ru: 'MacBook Pro'
    },
    description: {
      he: 'מחשב נייד מקצועי לעבודה ויצירה',
      en: 'Professional laptop for work and creativity',
      ru: 'Профессиональный ноутбук для работы и творчества'
    },
    category: 'electronics',
    imageUrl: '/api/placeholder/400/300?text=💻+MacBook+Pro',
    linkUrl: 'https://www.apple.com/il/macbook-pro/',
    linkTitle: {
      he: 'אתר אפל',
      en: 'Apple Website',
      ru: 'Сайт Apple'
    },
    suggestedAmount: 12000,
    priority: 'medium'
  },
  {
    id: 'apartment-down-payment',
    name: {
      he: 'מקדמה לדירה',
      en: 'Apartment Down Payment',
      ru: 'Первоначальный взнос за квартиру'
    },
    description: {
      he: 'מקדמה לרכישת דירה ראשונה',
      en: 'Down payment for first apartment purchase',
      ru: 'Первоначальный взнос за покупку первой квартиры'
    },
    category: 'housing',
    imageUrl: '/api/placeholder/400/300?text=🏠+Apartment',
    linkUrl: 'https://www.yad2.co.il',
    linkTitle: {
      he: 'יד 2 - דירות למכירה',
      en: 'Yad2 - Apartments for Sale',
      ru: 'Yad2 - Квартиры на продажу'
    },
    suggestedAmount: 500000,
    priority: 'high'
  },
  {
    id: 'wedding',
    name: {
      he: 'חתונה',
      en: 'Wedding',
      ru: 'Свадьба'
    },
    description: {
      he: 'חתונה זוגית חלומית עם 150 מוזמנים',
      en: 'Dream wedding celebration with 150 guests',
      ru: 'Свадьба мечты с 150 гостями'
    },
    category: 'life-events',
    imageUrl: '/api/placeholder/400/300?text=💒+Wedding',
    suggestedAmount: 120000,
    priority: 'high'
  },
  {
    id: 'gaming-setup',
    name: {
      he: 'סטאפ גיימינג',
      en: 'Gaming Setup',
      ru: 'Игровая установка'
    },
    description: {
      he: 'מחשב גיימינג חזק עם מסכים ואביזרים',
      en: 'Powerful gaming computer with monitors and accessories',
      ru: 'Мощный игровой компьютер с мониторами и аксессуарами'
    },
    category: 'electronics',
    imageUrl: '/api/placeholder/400/300?text=🎮+Gaming+Setup',
    linkUrl: 'https://www.ksp.co.il',
    linkTitle: {
      he: 'KSP טכנולוגיה',
      en: 'KSP Technology',
      ru: 'KSP Технологии'
    },
    suggestedAmount: 15000,
    priority: 'low'
  },
  {
    id: 'emergency-fund',
    name: {
      he: 'קרן חירום',
      en: 'Emergency Fund',
      ru: 'Резервный фонд'
    },
    description: {
      he: 'קרן חירום ל-6 חודשים של הוצאות',
      en: 'Emergency fund for 6 months of expenses',
      ru: 'Резервный фонд на 6 месяцев расходов'
    },
    category: 'savings',
    imageUrl: '/api/placeholder/400/300?text=🛡️+Emergency+Fund',
    suggestedAmount: 50000,
    priority: 'high'
  },
  {
    id: 'fitness-home-gym',
    name: {
      he: 'חדר כושר ביתי',
      en: 'Home Gym',
      ru: 'Домашний спортзал'
    },
    description: {
      he: 'ציוד כושר מקצועי לבית - משקולות, הליכון ואביזרים',
      en: 'Professional home fitness equipment - weights, treadmill and accessories',
      ru: 'Профессиональное домашнее фитнес-оборудование - веса, беговая дорожка и аксессуары'
    },
    category: 'health',
    imageUrl: '/api/placeholder/400/300?text=💪+Home+Gym',
    suggestedAmount: 20000,
    priority: 'medium'
  }
];