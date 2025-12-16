import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Users, CreditCard, UserCheck, Trash2, RefreshCw, KeyRound, Copy, Check } from "lucide-react";
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: string;
  username: string;
  email?: string;
  subscriptionStatus?: string;
  stripeCustomerId?: string;
  createdAt?: string;
}

export default function Admin() {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [resetPasswordDialog, setResetPasswordDialog] = useState<{ open: boolean; username: string; tempPassword: string }>({
    open: false,
    username: "",
    tempPassword: ""
  });
  const [copied, setCopied] = useState(false);
  
  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
    staleTime: 30000, // Cache for 30 seconds
  });

  const syncCategoriesMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/sync-categories', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to sync categories');
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({
        title: "✅ הקטגוריות עודכנו בהצלחה!",
        description: `נוספו ${data.addedCount} קטגוריות חדשות. סה"כ ${data.totalCategories} קטגוריות.`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "שגיאה בעדכון קטגוריות",
        description: error.message || "אירעה שגיאה בסנכרון הקטגוריות",
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to delete user');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: "המשתמש נמחק בהצלחה",
        description: "המשתמש הוסר מהמערכת",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "שגיאה במחיקת משתמש",
        description: error.message || "אירעה שגיאה במחיקת המשתמש",
      });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await fetch(`/api/admin/users/${userId}/reset-password`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to reset password');
      }
      return response.json();
    },
    onSuccess: (data) => {
      setResetPasswordDialog({
        open: true,
        username: data.username,
        tempPassword: data.tempPassword
      });
      setCopied(false);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "שגיאה באיפוס סיסמה",
        description: error.message || "אירעה שגיאה באיפוס הסיסמה",
      });
    },
  });

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(resetPasswordDialog.tempPassword);
      setCopied(true);
      toast({
        title: "הסיסמה הועתקה",
        description: "עכשיו תוכלי לשלוח אותה ללקוח",
      });
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "שגיאה בהעתקה",
        description: "נסי לסמן ולהעתיק ידנית",
      });
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'canceled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'past_due': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'active': return 'פעיל';
      case 'canceled': return 'מבוטל';
      case 'past_due': return 'פיגור בתשלום';
      case 'inactive': 
      default: return 'לא פעיל';
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'לא זמין';
    try {
      const date = new Date(dateString);
      return format(date, 'dd/MM/yyyy HH:mm', { 
        locale: i18n.language === 'he' ? he : undefined 
      });
    } catch {
      return 'לא זמין';
    }
  };

  const activeUsers = users?.filter(u => u.subscriptionStatus === 'active').length || 0;
  const totalUsers = users?.length || 0;

  if (isLoading) {
    return (
      <div className="container max-w-6xl mx-auto py-8 px-4">
        <div className="flex items-center gap-2 mb-8">
          <Users className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">ניהול משתמשים</h1>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          <span className="mr-3">טוען נתונים...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center gap-2 mb-8">
        <Users className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold" data-testid="text-admin-title">ניהול משתמשים</h1>
      </div>

      {/* Sync Categories Button */}
      <Card className="mb-6 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-lg mb-1">עדכון קטגוריות</h3>
              <p className="text-sm text-muted-foreground">
                הוסיפי את כל הקטגוריות החדשות כולל דלק וחניה, טיפוח ויופי, חיות מחמד ועוד...
              </p>
            </div>
            <Button
              onClick={() => syncCategoriesMutation.mutate()}
              disabled={syncCategoriesMutation.isPending}
              className="gap-2"
              data-testid="button-sync-categories"
            >
              {syncCategoriesMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  מעדכן...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  הוסיפי קטגוריות
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">סך הכל משתמשים</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-users">{totalUsers}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">מנויים פעילים</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-active-users">{activeUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">שיעור המרה</CardTitle>
            <CreditCard className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600" data-testid="text-conversion-rate">
              {totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            רשימת נרשמים
          </CardTitle>
          <CardDescription>
            כל המשתמשים הרשומים במערכת SmartBudget
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!users || users.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">אין משתמשים רשומים</h3>
              <p className="text-muted-foreground">כאשר משתמשים ירשמו למערכת, הם יופיעו כאן</p>
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((user) => (
                <div 
                  key={user.id} 
                  className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                  data-testid={`user-card-${user.id}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold" data-testid={`username-${user.id}`}>
                        {user.username}
                      </h4>
                      {user.email && (
                        <p className="text-sm text-muted-foreground" data-testid={`email-${user.id}`}>
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Badge 
                      className={getStatusColor(user.subscriptionStatus)}
                      data-testid={`status-${user.id}`}
                    >
                      {getStatusText(user.subscriptionStatus)}
                    </Badge>
                    
                    {user.stripeCustomerId && (
                      <Badge variant="outline" className="text-xs">
                        Stripe ID
                      </Badge>
                    )}

                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        if (window.confirm(`לאפס סיסמה עבור ${user.username}?`)) {
                          resetPasswordMutation.mutate(user.id);
                        }
                      }}
                      disabled={resetPasswordMutation.isPending}
                      data-testid={`button-reset-password-${user.id}`}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950"
                      title="איפוס סיסמה"
                    >
                      <KeyRound className="h-4 w-4" />
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        if (window.confirm(`האם את בטוחה שברצונך למחוק את ${user.username}?`)) {
                          deleteUserMutation.mutate(user.id);
                        }
                      }}
                      disabled={deleteUserMutation.isPending}
                      data-testid={`button-delete-${user.id}`}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={resetPasswordDialog.open} onOpenChange={(open) => setResetPasswordDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="bg-white dark:bg-gray-900">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" />
              סיסמה חדשה נוצרה
            </DialogTitle>
            <DialogDescription>
              הסיסמה החדשה עבור {resetPasswordDialog.username}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">סיסמה זמנית:</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-lg font-mono font-bold text-primary" dir="ltr">
                  {resetPasswordDialog.tempPassword}
                </code>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={copyPassword}
                  data-testid="button-copy-password"
                >
                  {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            
            <div className="text-sm text-muted-foreground space-y-1">
              <p>שלחי את הסיסמה ללקוח ב-WhatsApp או באימייל.</p>
              <p>הלקוח יוכל להתחבר עם הסיסמה הזו ולשנות אותה בהגדרות.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}