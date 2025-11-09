import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "react-i18next";
import { useCreateTransaction, useUpdateTransaction, useCategories } from "@/hooks/use-financial-data";
import { queryClient } from "@/lib/queryClient";
import { 
  Loader2, Upload, File, X, CalendarIcon,
  Utensils, Car, Gamepad2, Heart, ShoppingBag, 
  Zap, GraduationCap, Shield, Home, Smartphone,
  Package, Megaphone, Building, Truck, Receipt,
  DollarSign, Briefcase, TrendingUp, Gift, CreditCard,
  Store, Users, BarChart3, Handshake, Wallet,
  Coffee, Scissors, Dumbbell, Paintbrush, Plane, 
  Fuel, Wrench, Pill, PawPrint, Coins, HousePlus, 
  Calculator, Presentation, Globe, Bitcoin, 
  Dice6, ShoppingCart, FileImage, Stethoscope, Hammer, Sofa
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { he, enUS, ru } from 'date-fns/locale';
import { cn } from "@/lib/utils";

interface TransactionFormProps {
  transaction?: any;
  onSuccess: () => void;
  onCancel: () => void;
  initialType?: 'income' | 'expense' | null;
}

export function TransactionForm({ transaction, onSuccess, onCancel, initialType }: TransactionFormProps) {
  const { t } = useTranslation();
  const { data: categories, refetch: refetchCategories } = useCategories();
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringFrequency, setRecurringFrequency] = useState<"weekly" | "monthly" | "yearly">("monthly");
  const [isFixedAmount, setIsFixedAmount] = useState(true);
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState("");

  // Force refetch categories when form opens by clearing cache
  useEffect(() => {
    console.log("🔄 Clearing categories cache and refetching...");
    queryClient.removeQueries({ queryKey: ["/api/categories"] });
    refetchCategories().then(() => {
      console.log("✅ Categories refetched:", categories?.length);
    });
  }, []);

  // Debug: Log categories when they change
  useEffect(() => {
    if (categories) {
      console.log("📋 Total categories loaded:", categories.length);
      const renovationsAndFurniture = categories.filter(c => 
        c.name === "שיפוצים" || c.name === "ריהוט"
      );
      console.log("🏠 Renovations & Furniture categories:", renovationsAndFurniture);
      
      // Log all home categories
      const homeCategories = categories.filter(c => c.categoryGroup === "🏠 בית ומשק בית");
      console.log("🏠 All Home & Household categories:", homeCategories.map(c => c.name));
    }
  }, [categories]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      description: transaction?.description || "",
      amount: transaction?.amount || "",
      category: transaction?.category || "",
      type: transaction?.type || initialType || "",
      date: transaction?.date ? new Date(transaction.date) : new Date(),
    },
  });

  // Register the type, category, and date fields for validation
  useEffect(() => {
    register("type", { required: t('messages.required_field') });
    register("category", { required: t('messages.required_field') });
    register("date", { required: t('messages.required_field') });
  }, [register, t]);


  const watchedType = watch("type");
  const watchedCategory = watch("category");

  const filteredCategories = categories?.filter(cat => cat.type === watchedType) || [];

  // Popular categories for quick access
  const popularExpenseCategories = [
    "מזון ומשקאות",
    "בית קפה ומסעדות", 
    "דלק וחניה",
    "תחבורה",
    "חשבונות (חשמל, מים, גז)",
    "משכנתא/שכירות",
    "תקשורת (טלפון, אינטרנט)",
    "ביטוחים",
    "קניות ביגוד",
    "בריאות ותרופות"
  ];

  const popularIncomeCategories = [
    "משכורת",
    "פרילנס/עבודה עצמאית",
    "מכירות מוצרים"
  ];

  const popularCategoryNames = watchedType === 'expense' ? popularExpenseCategories : popularIncomeCategories;
  
  const popularCategories = filteredCategories.filter(cat => popularCategoryNames.includes(cat.name));
  
  // Remove popular categories from their original groups to avoid duplicates
  const nonPopularCategories = filteredCategories.filter(cat => !popularCategoryNames.includes(cat.name));

  // Group categories by categoryGroup field from database (excluding popular ones to avoid duplicates)
  const defaultGroup = watchedType === 'expense' ? 'אחר' : '🎁 אחר';
  const groupedCategories = nonPopularCategories.reduce((acc, category) => {
    const group = category.categoryGroup || defaultGroup;
    if (!acc[group]) acc[group] = [];
    acc[group].push(category);
    return acc;
  }, {} as Record<string, typeof filteredCategories>);

  // Get sorted group names for consistent display order
  const groupOrder = watchedType === 'expense' 
    ? ["🏠 בית ומשק בית", "🚗 תחבורה", "🍽️ מזון ומסעדות", "👗 קניות והופעה", "🏥 בריאות", "🎉 בילויים ופנאי", "💰 פיננסים", "💼 עסק ומקצוע", "אחר"]
    : ["💼 עבודה ועסק", "💰 השקעות", "🎁 אחר"];
  
  const sortedGroupNames = Object.keys(groupedCategories).sort((a, b) => {
    const indexA = groupOrder.indexOf(a);
    const indexB = groupOrder.indexOf(b);
    if (indexA === -1 && indexB === -1) return a.localeCompare(b);
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });

  // Debug: Log grouped categories
  if (watchedType === 'expense') {
    console.log("📊 Grouped categories:", Object.keys(groupedCategories));
    if (groupedCategories["🏠 בית ומשק בית"]) {
      const homeCategories = groupedCategories["🏠 בית ומשק בית"];
      console.log("🏠 Categories in Home group:", homeCategories.map(c => c.name));
    }
  }

  // Translate category group names
  const translateGroupName = (groupName: string) => {
    const groupTranslations: { [key: string]: string } = {
      "⭐ נפוצות": t('category_groups.popular'),
      "🏠 בית ומשק בית": t('category_groups.household'),
      "🚗 תחבורה": t('category_groups.transportation'),
      "🍽️ מזון ומסעדות": t('category_groups.food_restaurants'),
      "👗 קניות והופעה": t('category_groups.shopping_appearance'),
      "🏥 בריאות": t('category_groups.health'),
      "🎉 בילויים ופנאי": t('category_groups.entertainment'),
      "💰 פיננסים": t('category_groups.finance'),
      "💼 עסק ומקצוע": t('category_groups.business'),
      "אחר": t('category_groups.other'),
      "💼 עבודה ועסק": t('category_groups.work_business'),
      "💰 השקעות": t('category_groups.investments'),
      "🎁 אחר": t('category_groups.other_income')
    };
    return groupTranslations[groupName] || groupName;
  };

  // Subcategories mapping
  const getSubcategoriesForCategory = (categoryName: string): string[] => {
    const subcategoriesMap: { [key: string]: string[] } = {
      // הוצאות
      "מזון ומשקאות": ["supermarket", "grocery_store", "bakery", "butcher", "vegetables_fruits"],
      "תחבורה": ["public_transport", "taxi_uber", "train", "parking"],
      "בידור ופנאי": ["cinema", "theater", "concert", "sports_event", "streaming"],
      "בריאות ותרופות": ["pharmacy", "doctor", "dentist", "lab_tests", "medical_equipment"],
      "קניות ביגוד": ["clothing", "shoes", "accessories", "children_clothing"],
      "חשבונות (חשמל, מים, גז)": ["electricity", "water", "gas", "municipal_tax"],
      "חינוך וילדים": ["kindergarten", "school", "tutoring", "books", "activities"],
      "ביטוחים": ["health_insurance", "car_insurance", "home_insurance", "life_insurance"],
      "משכנתא/שכירות": ["rent", "mortgage", "vaad_bayit", "maintenance"],
      "תקשורת (טלפון, אינטרנט)": ["mobile", "internet", "landline", "tv_cable"],
      "חיות מחמד": ["vet", "pet_food", "pet_grooming", "pet_accessories"],
      "שיפוצים": ["painting", "plumbing", "electrical_work", "flooring", "windows_doors"],
      "ריהוט": ["sofa", "beds", "dining_table", "closets", "office_furniture"],
      "בית קפה ומסעדות": ["cafe", "restaurant", "fast_food", "delivery", "bakery_cafe"],
      "טיפוח ויופי": ["hairdresser", "cosmetics", "spa", "nails"],
      "ספורט וכושר": ["gym", "personal_training", "sports_equipment", "swimming_pool"],
      "תחביבים": ["art_supplies", "music", "photography", "crafts"],
      "מתנות לאחרים": ["birthday", "wedding", "holiday", "general_gift"],
      "ימי הולדת ואירועים משפחתיים": ["birthday_party", "wedding_event", "bar_mitzvah", "brit_milah", "engagement", "anniversary", "family_celebration", "gift_wrapping", "flowers", "cake"],
      "טיולים ונופש": ["hotel", "flight", "attraction", "tour"],
      "דלק וחניה": ["gas_station", "parking_lot", "car_wash"],
      "תחזוקת רכב": ["garage", "spare_parts", "oil_change", "tire_change"],
      "שיפוצים ורהיטים": ["furniture", "appliances", "renovation_materials", "painting", "plumbing", "electrical_work", "flooring"],
      
      // הכנסות
      "משכורת": ["monthly_salary", "bonus", "overtime"],
      "פרילנס/עבודה עצמאית": ["project", "hourly_work", "consulting"],
      "השקעות ודיבידנדים": ["stocks", "bonds", "dividends", "interest"],
      "מכירות מוצרים": ["online_sale", "marketplace", "store"],
    };
    return subcategoriesMap[categoryName] || [];
  };

  const subcategoriesForSelectedCategory = getSubcategoriesForCategory(watchedCategory || "");

  const getCategoryTranslationKey = (categoryName: string) => {
    const nameToKeyMap: { [key: string]: string } = {
      "מזון ומשקאות": "food_drinks",
      "תחבורה": "transportation",
      "בידור ופנאי": "entertainment",
      "בריאות ותרופות": "health",
      "קניות ביגוד": "shopping",
      "חשבונות (חשמל, מים, גז)": "utilities",
      "חינוך וילדים": "education",
      "ביטוחים": "insurance",
      "משכנתא/שכירות": "mortgage_rent",
      "תקשורת (טלפון, אינטרנט)": "communication",
      "חיות מחמד": "pets",
      "שיפוצים": "renovations",
      "ריהוט": "furniture",
      "בית קפה ומסעדות": "cafe_restaurants",
      "טיפוח ויופי": "beauty_care",
      "ספורט וכושר": "sports_fitness",
      "תחביבים": "hobbies",
      "מתנות לאחרים": "gifts_others",
      "ימי הולדת ואירועים משפחתיים": "birthdays_family_events",
      "טיולים ונופש": "travel_vacation",
      "דלק וחניה": "fuel_parking",
      "תחזוקת רכב": "car_maintenance",
      "הלוואות והחזרים": "loans_repayments",
      "תרומות וצדקה": "donations_charity",
      "ויטמינים ותוספי תזונה": "vitamins_supplements",
      "רכישת סחורה": "business_inventory",
      "הוצאות שיווק ופרסום": "marketing",
      "שיפוצים ורהיטים": "renovations_furniture",
      "הוצאות משרד": "office_expenses",
      "הוצאות תחבורה עסקית": "business_transport",
      "עמלות ועלויות": "fees_costs",
      "משכורת": "salary",
      "פרילנס/עבודה עצמאית": "freelance",
      "השקעות ודיבידנדים": "investments",
      "קצבאות וביטוח לאומי": "benefits",
      "מתנות ומענקים": "gifts",
      "הכנסות משכירות": "rental_income",
      "מכירת חפצים": "selling_items",
      "מענק ממשלתי": "government_grant",
      "פיצויים ביטוח": "insurance_compensation",
      "החזרי מס": "tax_refunds",
      "הכנסות פסיביות": "passive_income",
      "שכר הרצאות/הדרכות": "lecture_income",
      "מכירות באינטרנט": "online_sales",
      "הכנסות קריפטו": "crypto_income",
      "הכנסות מהימורים/לוטו": "gambling_lottery",
      "מכירות מוצרים": "product_sales",
      "שירותי ליווי מקצועי": "consulting",
      "רווחי מסחר": "trading_profits",
      "עמלות ומתווכות": "commissions",
      "הכנסות אחרות": "other_income"
    };
    return nameToKeyMap[categoryName] || categoryName;
  };

  const getCategoryIcon = (categoryName: string) => {
    const iconMap: { [key: string]: any } = {
      // הוצאות בסיסיות
      "מזון ומשקאות": Utensils,
      "תחבורה": Car,
      "בידור ופנאי": Gamepad2,
      "בריאות ותרופות": Stethoscope,
      "קניות ביגוד": ShoppingBag,
      "חשבונות (חשמל, מים, גז)": Zap,
      "חינוך וילדים": GraduationCap,
      "ביטוחים": Shield,
      "משכנתא/שכירות": Home,
      "תקשורת (טלפון, אינטרנט)": Smartphone,
      
      // הוצאות חיים נוספות
      "חיות מחמד": PawPrint,
      "שיפוצים": Hammer,
      "ריהוט": Sofa,
      "בית קפה ומסעדות": Coffee,
      "טיפוח ויופי": Scissors,
      "ספורט וכושר": Dumbbell,
      "תחביבים": Paintbrush,
      "מתנות לאחרים": Gift,
      "ימי הולדת ואירועים משפחתיים": Gift,
      "טיולים ונופש": Plane,
      "דלק וחניה": Fuel,
      "תחזוקת רכב": Wrench,
      "הלוואות והחזרים": CreditCard,
      "תרומות וצדקה": Heart,
      "ויטמינים ותוספי תזונה": Pill,
      
      // הוצאות עסק
      "רכישת סחורה": Package,
      "הוצאות שיווק ופרסום": Megaphone,
      "הוצאות משרד": Building,
      "הוצאות תחבורה עסקית": Truck,
      "עמלות ועלויות": Receipt,
      
      // הכנסות בסיסיות
      "משכורת": DollarSign,
      "פרילנס/עבודה עצמאית": Briefcase,
      "השקעות ודיבידנדים": TrendingUp,
      "קצבאות וביטוח לאומי": Gift,
      "מתנות ומענקים": CreditCard,
      
      // הכנסות נוספות
      "הכנסות משכירות": HousePlus,
      "מכירת חפצים": ShoppingCart,
      "מענק ממשלתי": FileImage,
      "פיצויים ביטוח": Shield,
      "החזרי מס": Calculator,
      "הכנסות פסיביות": Coins,
      "שכר הרצאות/הדרכות": Presentation,
      "מכירות באינטרנט": Globe,
      "הכנסות קריפטו": Bitcoin,
      "הכנסות מהימורים/לוטו": Dice6,
      
      // הכנסות עסק
      "מכירות מוצרים": Store,
      "שירותי ליווי מקצועי": Users,
      "רווחי מסחר": BarChart3,
      "עמלות ומתווכות": Handshake,
      "הכנסות אחרות": Wallet
    };
    return iconMap[categoryName] || Wallet;
  };

  const onSubmit = async (data: any) => {
    try {
      // Convert files to base64 strings for storage
      const attachmentData = await Promise.all(
        attachments.map(async (file) => {
          const base64 = await fileToBase64(file);
          return {
            name: file.name,
            type: file.type,
            size: file.size,
            data: base64,
          };
        })
      );

      const formattedData = {
        ...data,
        amount: data.amount.toString(),
        date: data.date ? (data.date instanceof Date ? data.date.toISOString() : data.date) : new Date().toISOString(),
        attachments: attachmentData.map(att => JSON.stringify(att)),
      };

      if (transaction) {
        // When editing, if recurring is checked, we need to convert to recurring
        if (isRecurring) {
          // Delete the old transaction and create new recurring
          const { queryClient } = await import('@/lib/queryClient');
          const { apiRequest } = await import('@/lib/queryClient');
          
          // Delete old transaction
          await apiRequest('DELETE', `/api/transactions/${transaction.id}`);
          
          // Create new recurring transaction
          const recurringData = {
            ...formattedData,
            frequency: recurringFrequency,
            isFixed: isFixedAmount,
          };
          
          const response = await fetch('/api/transactions/create-recurring', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(recurringData),
          });
          
          if (!response.ok) {
            throw new Error('Failed to create recurring transaction');
          }

          queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
          queryClient.invalidateQueries({ queryKey: ['/api/recurring-transactions'] });
        } else {
          // Regular edit
          await updateTransaction.mutateAsync({ id: transaction.id, data: formattedData });
        }
      } else {
        // Creating new transaction
        if (isRecurring) {
          // Create recurring transaction + 12 pre-generated transactions
          const recurringData = {
            ...formattedData,
            frequency: recurringFrequency,
            isFixed: isFixedAmount,
          };
          
          // Call new endpoint to create recurring transaction + bulk transactions
          const response = await fetch('/api/transactions/create-recurring', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(recurringData),
          });
          
          if (!response.ok) {
            throw new Error('Failed to create recurring transaction');
          }

          // Invalidate queries to refresh data
          const { queryClient } = await import('@/lib/queryClient');
          queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
          queryClient.invalidateQueries({ queryKey: ['/api/recurring-transactions'] });
        } else {
          // Regular transaction
          await createTransaction.mutateAsync(formattedData);
        }
      }
      onSuccess();
    } catch (error) {
      // Error handling is done in the mutation hooks
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleTypeChange = (type: string) => {
    setValue("type", type, { shouldValidate: true, shouldDirty: true });
    setValue("category", ""); // Reset category when type changes
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" data-testid="form-transaction">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label htmlFor="category" className="block text-sm font-medium text-foreground">
              {t('transactions.category')}
            </Label>
            {watchedType && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setUseCustomCategory(!useCustomCategory);
                  setValue("category", "");
                  setCustomCategory("");
                }}
                className="text-xs h-7 px-2"
                data-testid="button-toggle-custom-category"
              >
                {useCustomCategory ? "📋 רשימה" : "✏️ הזן ידנית"}
              </Button>
            )}
          </div>
          {!watchedType && (
            <p className="text-sm text-muted-foreground mb-2">
              {t('transactions.select_type_first')}
            </p>
          )}
          {useCustomCategory ? (
            <Input
              value={customCategory}
              onChange={(e) => {
                setCustomCategory(e.target.value);
                setValue("category", e.target.value, { shouldValidate: true });
              }}
              placeholder={t('transactions.enter_custom_category') || "Enter category name"}
              className="border-2 shadow-md font-medium bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:border-blue-400 focus:border-blue-500 text-gray-900 dark:text-gray-100"
              data-testid="input-custom-category"
            />
          ) : (
            <Select
              value={watch("category")}
              onValueChange={(value) => setValue("category", value, { shouldValidate: true })}
              disabled={!watchedType}
              data-testid="select-transaction-category"
            >
              <SelectTrigger className={`border-2 shadow-md font-medium ${!watchedType 
                ? 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:border-blue-400 focus:border-blue-500 text-gray-900 dark:text-gray-100'
              }`}>
                <SelectValue 
                  placeholder={!watchedType ? t('transactions.select_type_first') : t('transactions.category')} 
                  className="font-medium" 
                />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-xl z-50 max-h-80 overflow-y-auto">
              {/* Popular Categories First */}
              {popularCategories.length > 0 && (
                <SelectGroup>
                  <SelectLabel className="text-xs font-semibold text-primary px-2 py-1.5">
                    {translateGroupName("⭐ נפוצות")}
                  </SelectLabel>
                  {popularCategories.map((category) => {
                    const IconComponent = getCategoryIcon(category.name);
                    const translationKey = getCategoryTranslationKey(category.name);
                    const displayName = t(`categories.${translationKey}`);
                    return (
                      <SelectItem 
                        key={`popular-${category.id}`} 
                        value={category.name}
                        className="text-gray-900 dark:text-gray-100 hover:bg-blue-100 dark:hover:bg-blue-900 hover:text-blue-900 dark:hover:text-blue-100 cursor-pointer py-3 px-4 border-b border-gray-100 dark:border-gray-700 last:border-b-0 font-medium"
                      >
                        <div className="flex items-center space-x-3 rtl:space-x-reverse">
                          <IconComponent className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                          <span>{displayName}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectGroup>
              )}

              {/* All Other Groups */}
              {sortedGroupNames.map((groupName) => (
                <SelectGroup key={groupName}>
                  <SelectLabel className="text-xs font-semibold text-primary px-2 py-1.5">
                    {translateGroupName(groupName)}
                  </SelectLabel>
                  {groupedCategories[groupName].map((category) => {
                    const IconComponent = getCategoryIcon(category.name);
                    const translationKey = getCategoryTranslationKey(category.name);
                    const displayName = t(`categories.${translationKey}`);
                    
                    // Debug log for renovations and furniture
                    if (category.name === "שיפוצים" || category.name === "ריהוט") {
                      console.log(`🔍 Rendering ${category.name}:`, {
                        translationKey,
                        displayName,
                        groupName,
                        categoryId: category.id
                      });
                    }
                    
                    return (
                      <SelectItem 
                        key={category.id} 
                        value={category.name}
                        className="text-gray-900 dark:text-gray-100 hover:bg-blue-100 dark:hover:bg-blue-900 hover:text-blue-900 dark:hover:text-blue-100 cursor-pointer py-3 px-4 border-b border-gray-100 dark:border-gray-700 last:border-b-0 font-medium"
                      >
                        <div className="flex items-center space-x-3 rtl:space-x-reverse">
                          <IconComponent className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                          <span>{displayName}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectGroup>
              ))}
              </SelectContent>
            </Select>
          )}
          {errors.category && (
            <p className="text-sm text-destructive mt-1">{String(errors.category.message)}</p>
          )}
        </div>

        <div>
          <Label htmlFor="description" className="block text-sm font-medium text-foreground mb-2">
            {t('transactions.description')}
          </Label>
          <Input
            id="description"
            {...register("description", { required: t('messages.required_field') })}
            placeholder={t('transactions.description_placeholder')}
            data-testid="input-transaction-description"
          />
          {watchedCategory && subcategoriesForSelectedCategory.length > 0 && (
            <div className="mt-2">
              <p className="text-xs text-muted-foreground mb-1.5">{t('transactions.suggested_descriptions')}:</p>
              <div className="flex flex-wrap gap-1.5">
                {subcategoriesForSelectedCategory.map((suggestion) => (
                  <Button
                    key={suggestion}
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-7 text-xs hover-elevate bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100 border border-blue-300 dark:border-blue-700 hover:bg-blue-200 dark:hover:bg-blue-800"
                    onClick={() => setValue("description", t(`subcategories.${suggestion}`))}
                  >
                    {t(`subcategories.${suggestion}`)}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {errors.description && (
            <p className="text-sm text-destructive mt-1">{String(errors.description.message)}</p>
          )}
        </div>

        <div>
          <Label htmlFor="amount" className="block text-sm font-medium text-foreground mb-2">
            {t('transactions.amount')}
          </Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            min="0"
            {...register("amount", { 
              required: t('messages.required_field'),
              min: { value: 0.01, message: "Amount must be greater than 0" }
            })}
            placeholder="0.00"
            data-testid="input-transaction-amount"
          />
          {errors.amount && (
            <p className="text-sm text-destructive mt-1">{String(errors.amount.message)}</p>
          )}
        </div>

        <div>
          <Label className="block text-sm font-medium text-foreground mb-2">
            {t('transactions.date')}
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "w-full justify-start text-right font-normal border-2 shadow-md hover:border-blue-400",
                  !watch("date") && "text-muted-foreground"
                )}
                data-testid="button-select-date"
              >
                <CalendarIcon className="ml-2 h-4 w-4 rtl:ml-0 rtl:mr-2" />
                {watch("date") ? (
                  format(new Date(watch("date")), "PPP", { 
                    locale: t('language') === 'he' ? he : t('language') === 'ru' ? ru : enUS 
                  })
                ) : (
                  <span>{t('transactions.select_date')}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-white dark:bg-gray-900 text-foreground" align="start">
              <Calendar
                mode="single"
                selected={watch("date") ? new Date(watch("date")) : undefined}
                onSelect={(date) => date && setValue("date", date, { shouldValidate: true })}
                initialFocus
                locale={t('language') === 'he' ? he : t('language') === 'ru' ? ru : enUS}
              />
            </PopoverContent>
          </Popover>
          {errors.date && (
            <p className="text-sm text-destructive mt-1">{String(errors.date.message)}</p>
          )}
        </div>

        <div>
          <Label className="block text-sm font-medium text-foreground mb-2">
            {t('transactions.type')} {!watchedType && "*"}
          </Label>
          {!watchedType && (
            <p className="text-sm text-muted-foreground mb-2">
              {t('transactions.select_transaction_type')}
            </p>
          )}
          <div className="flex bg-muted rounded-lg p-1" data-testid="toggle-transaction-type">
            <Button
              type="button"
              variant={watchedType === "income" ? "default" : "ghost"}
              size="sm"
              className={`flex-1 h-8 ${
                watchedType === "income"
                  ? "bg-green-500 text-white hover:bg-green-600"
                  : "text-muted-foreground"
              }`}
              onClick={() => handleTypeChange("income")}
              data-testid="button-type-income"
            >
              {t('transactions.income')}
            </Button>
            <Button
              type="button"
              variant={watchedType === "expense" ? "default" : "ghost"}
              size="sm"
              className={`flex-1 h-8 ${
                watchedType === "expense"
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : "text-muted-foreground"
              }`}
              onClick={() => handleTypeChange("expense")}
              data-testid="button-type-expense"
            >
              {t('transactions.expense')}
            </Button>
          </div>
          {errors.type && (
            <p className="text-sm text-destructive mt-1">{String(errors.type.message)}</p>
          )}
        </div>
      </div>

      {/* Recurring Transaction Options */}
      <div className="space-y-4 border-t pt-4">
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <Checkbox
            id="is-recurring"
            checked={isRecurring}
            onCheckedChange={(checked) => setIsRecurring(checked as boolean)}
            data-testid="checkbox-recurring"
          />
          <Label htmlFor="is-recurring" className="text-sm font-medium text-foreground cursor-pointer">
            {t('transactions.make_recurring')}
          </Label>
        </div>

        {isRecurring && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-7 rtl:pl-0 rtl:pr-7">
            <div>
              <Label htmlFor="frequency" className="block text-sm font-medium text-foreground mb-2">
                {t('transactions.frequency')}
              </Label>
              <Select
                value={recurringFrequency}
                onValueChange={(value: "weekly" | "monthly" | "yearly") => setRecurringFrequency(value)}
                data-testid="select-frequency"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-900">
                  <SelectItem value="weekly" data-testid="option-weekly">
                    {t('transactions.weekly')}
                  </SelectItem>
                  <SelectItem value="monthly" data-testid="option-monthly">
                    {t('transactions.monthly')}
                  </SelectItem>
                  <SelectItem value="yearly" data-testid="option-yearly">
                    {t('transactions.yearly')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="amount-type" className="block text-sm font-medium text-foreground mb-2">
                {t('transactions.amount_type')}
              </Label>
              <Select
                value={isFixedAmount ? "true" : "false"}
                onValueChange={(value) => setIsFixedAmount(value === "true")}
                data-testid="select-amount-type"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-900">
                  <SelectItem value="true" data-testid="option-fixed">
                    {t('transactions.fixed_amount')}
                  </SelectItem>
                  <SelectItem value="false" data-testid="option-variable">
                    {t('transactions.variable_amount')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>

      {/* Save button - closer to the fields */}
      <div className="flex items-center gap-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          data-testid="button-save-transaction"
          className="h-11"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 animate-spin" />}
          {t('transactions.save_transaction')}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          data-testid="button-cancel-transaction"
          className="h-11"
        >
          {t('actions.cancel')}
        </Button>
      </div>

      {/* File Upload Section */}
      <div className="space-y-4">
        <Label className="block text-sm font-medium text-foreground">
          {t('transactions.receipts_attachments')}
        </Label>
        
        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
          <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <div className="text-sm text-muted-foreground mb-4">
            {t('transactions.drag_files_or_click')}
          </div>
          <input
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx,.txt"
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload"
            data-testid="input-file-upload"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => document.getElementById('file-upload')?.click()}
            data-testid="button-choose-files"
          >
            <Upload className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {t('transactions.choose_files')}
          </Button>
        </div>

        {/* Display uploaded files */}
        {attachments.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">{t('transactions.selected_files')}:</Label>
            <div className="grid gap-2">
              {attachments.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center space-x-3 rtl:space-x-reverse">
                    <File className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="text-sm font-medium">{file.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeAttachment(index)}
                    data-testid={`button-remove-file-${index}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
