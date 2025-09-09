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
  },
  {
    id: 'academic-studies',
    name: {
      he: 'לימודים אקדמיים',
      en: 'Academic Studies',
      ru: 'Академическое образование'
    },
    description: {
      he: 'תואר ראשון או שני, קורס מקצועי להתפתחות בקריירה',
      en: 'Bachelor or master degree, professional course for career development',
      ru: 'Степень бакалавра или магистра, профессиональный курс для развития карьеры'
    },
    category: 'education',
    imageUrl: '/api/placeholder/400/300?text=🎓+Studies',
    linkUrl: 'https://www.openu.ac.il',
    linkTitle: {
      he: 'האוניברסיטה הפתוחה',
      en: 'Open University',
      ru: 'Открытый университет'
    },
    suggestedAmount: 50000,
    priority: 'high'
  },
  {
    id: 'child-wedding',
    name: {
      he: 'חתונת הילד/ילדה',
      en: 'Child\'s Wedding',
      ru: 'Свадьба ребенка'
    },
    description: {
      he: 'תקציב לחתונה של הילד או הילדה',
      en: 'Budget for son or daughter wedding celebration',
      ru: 'Бюджет на свадьбу сына или дочери'
    },
    category: 'family-events',
    imageUrl: '/api/placeholder/400/300?text=💍+Wedding',
    suggestedAmount: 200000,
    priority: 'high'
  },
  {
    id: 'bar-bat-mitzvah',
    name: {
      he: 'בר/בת מצווה',
      en: 'Bar/Bat Mitzvah',
      ru: 'Бар/Бат-мицва'
    },
    description: {
      he: 'חגיגת בר או בת מצווה לילד/ילדה',
      en: 'Bar or Bat Mitzvah celebration for child',
      ru: 'Празднование Бар или Бат-мицвы для ребенка'
    },
    category: 'family-events',
    imageUrl: '/api/placeholder/400/300?text=🕎+Bar+Mitzvah',
    suggestedAmount: 50000,
    priority: 'medium'
  },
  {
    id: 'home-renovation',
    name: {
      he: 'שיפוץ הבית',
      en: 'Home Renovation',
      ru: 'Ремонт дома'
    },
    description: {
      he: 'שיפוץ מטבח, חדרי רחצה וחדרים בבית',
      en: 'Kitchen, bathroom and room renovation project',
      ru: 'Проект ремонта кухни, ванной комнаты и комнат'
    },
    category: 'housing',
    imageUrl: '/api/placeholder/400/300?text=🔨+Renovation',
    suggestedAmount: 100000,
    priority: 'medium'
  },
  {
    id: 'kitchen-appliances',
    name: {
      he: 'מכשירי חשמל למטבח',
      en: 'Kitchen Appliances',
      ru: 'Кухонная техника'
    },
    description: {
      he: 'מקרר, תנור, כיריים ומדיח כלים חדשים',
      en: 'New refrigerator, oven, stove and dishwasher',
      ru: 'Новый холодильник, духовка, плита и посудомоечная машина'
    },
    category: 'appliances',
    imageUrl: '/api/placeholder/400/300?text=🏠+Appliances',
    linkUrl: 'https://www.ksp.co.il',
    linkTitle: {
      he: 'KSP מכשירי חשמל',
      en: 'KSP Electronics',
      ru: 'KSP Электроника'
    },
    suggestedAmount: 35000,
    priority: 'medium'
  },
  {
    id: 'electric-bike',
    name: {
      he: 'אופניים חשמליים',
      en: 'Electric Bike',
      ru: 'Электровелосипед'
    },
    description: {
      he: 'אופניים חשמליים איכותיים לנסיעות בעיר',
      en: 'Quality electric bike for city commuting',
      ru: 'Качественный электровелосипед для городских поездок'
    },
    category: 'transportation',
    imageUrl: '/api/placeholder/400/300?text=🚲+E-Bike',
    suggestedAmount: 8000,
    priority: 'medium'
  },
  {
    id: 'solar-system',
    name: {
      he: 'מערכת סולארית',
      en: 'Solar Panel System',
      ru: 'Солнечная система'
    },
    description: {
      he: 'התקנת מערכת סולארית על הגג לחיסכון בחשמל',
      en: 'Rooftop solar panel installation for electricity savings',
      ru: 'Установка солнечных панелей на крыше для экономии электроэнергии'
    },
    category: 'green-energy',
    imageUrl: '/api/placeholder/400/300?text=☀️+Solar',
    suggestedAmount: 60000,
    priority: 'medium'
  },
  {
    id: 'driving-lessons',
    name: {
      he: 'קורס נהיגה לילד/ילדה',
      en: 'Driving Lessons for Child',
      ru: 'Уроки вождения для ребенка'
    },
    description: {
      he: 'קורס נהיגה מלא כולל בחינות ורישיון',
      en: 'Complete driving course including exams and license',
      ru: 'Полный курс вождения включая экзамены и лицензию'
    },
    category: 'education',
    imageUrl: '/api/placeholder/400/300?text=🚗+Driving',
    suggestedAmount: 8000,
    priority: 'medium'
  },
  {
    id: 'asia-trip',
    name: {
      he: 'טיול במזרח הרחוק',
      en: 'Asia Trip',
      ru: 'Поездка в Азию'
    },
    description: {
      he: 'טיול של 3 שבועות ביפן, תאילנד וויטנאם',
      en: '3-week trip to Japan, Thailand and Vietnam',
      ru: '3-недельная поездка в Японию, Таиланд и Вьетнам'
    },
    category: 'travel',
    imageUrl: '/api/placeholder/400/300?text=🌏+Asia+Trip',
    linkUrl: 'https://www.booking.com',
    linkTitle: {
      he: 'הזמנת טיסות ומלונות',
      en: 'Book Flights and Hotels',
      ru: 'Бронирование рейсов и отелей'
    },
    suggestedAmount: 35000,
    priority: 'low'
  },
  {
    id: 'child-computer',
    name: {
      he: 'מחשב לילד/ילדה',
      en: 'Computer for Child',
      ru: 'Компьютер для ребенка'
    },
    description: {
      he: 'מחשב נייד או שולחני ללימודים ופרויקטים',
      en: 'Laptop or desktop computer for studies and projects',
      ru: 'Ноутбук или настольный компьютер для учебы и проектов'
    },
    category: 'electronics',
    imageUrl: '/api/placeholder/400/300?text=💻+Computer',
    suggestedAmount: 6000,
    priority: 'medium'
  },
  {
    id: 'laundry-machines',
    name: {
      he: 'מכונת כביסה ומייבש',
      en: 'Washing Machine & Dryer',
      ru: 'Стиральная машина и сушилка'
    },
    description: {
      he: 'מכונות כביסה ויבוש חדשות וחסכוניות',
      en: 'New energy-efficient washing machine and dryer',
      ru: 'Новая энергоэффективная стиральная машина и сушилка'
    },
    category: 'appliances',
    imageUrl: '/api/placeholder/400/300?text=🧺+Laundry',
    suggestedAmount: 12000,
    priority: 'medium'
  },
  {
    id: 'dental-treatment',
    name: {
      he: 'טיפול שיניים פרטי',
      en: 'Private Dental Treatment',
      ru: 'Частное стоматологическое лечение'
    },
    description: {
      he: 'יישור שיניים, שתלים או טיפול מקיף',
      en: 'Orthodontics, implants or comprehensive treatment',
      ru: 'Ортодонтия, имплантаты или комплексное лечение'
    },
    category: 'health',
    imageUrl: '/api/placeholder/400/300?text=🦷+Dental',
    suggestedAmount: 25000,
    priority: 'medium'
  },
  {
    id: 'annual-gym',
    name: {
      he: 'מנוי כושר שנתי',
      en: 'Annual Gym Membership',
      ru: 'Годовое членство в спортзале'
    },
    description: {
      he: 'מנוי שנתי לכל המשפחה במועדון כושר',
      en: 'Annual gym membership for the whole family',
      ru: 'Годовое членство в спортзале для всей семьи'
    },
    category: 'health',
    imageUrl: '/api/placeholder/400/300?text=🏋️+Gym',
    suggestedAmount: 8000,
    priority: 'low'
  },
  {
    id: 'professional-course',
    name: {
      he: 'קורס מקצועי',
      en: 'Professional Course',
      ru: 'Профессиональный курс'
    },
    description: {
      he: 'קורס השתלמות מקצועית או לימוד מקצוע חדש',
      en: 'Professional development course or new skill training',
      ru: 'Курс профессионального развития или обучение новому навыку'
    },
    category: 'education',
    imageUrl: '/api/placeholder/400/300?text=📚+Course',
    suggestedAmount: 15000,
    priority: 'medium'
  }
];