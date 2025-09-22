import { useState } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Plus, Check, X, Heart, Star } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { WishListItem, InsertWishListItem } from "@shared/schema";

const wishListSchema = z.object({
  title: z.string().min(1, "required"),
  description: z.string().optional(),
});

type WishListFormData = z.infer<typeof wishListSchema>;

export function WishList() {
  const { t } = useGenderedTranslation();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<WishListFormData>({
    resolver: zodResolver(wishListSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  // Query for wish list items
  const { data: wishList = [], isLoading } = useQuery<WishListItem[]>({
    queryKey: ['/api/wishlist'],
  });

  // Create wish list item mutation
  const createMutation = useMutation({
    mutationFn: async (data: InsertWishListItem) => {
      const response = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create wish list item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: t('wishlist.wish_added'),
        description: t('wishlist.wish_added_desc'),
      });
    },
    onError: () => {
      toast({
        title: t('wishlist.error'),
        description: t('wishlist.error_add'),
        variant: "destructive",
      });
    },
  });

  // Toggle completion mutation
  const toggleCompletionMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      const response = await fetch(`/api/wishlist/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: completed ? "true" : "false" }),
      });
      if (!response.ok) throw new Error('Failed to update wish list item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
    },
    onError: () => {
      toast({
        title: t('wishlist.error'),
        description: t('wishlist.error_update'),
        variant: "destructive",
      });
    },
  });

  // Delete wish list item mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/wishlist/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete wish list item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
      toast({
        title: t('wishlist.wish_deleted'),
        description: t('wishlist.wish_deleted_desc'),
      });
    },
    onError: () => {
      toast({
        title: t('wishlist.error'),
        description: t('wishlist.error_delete'),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: WishListFormData) => {
    createMutation.mutate({
      title: data.title,
      description: data.description || undefined,
    });
  };

  const handleToggleCompletion = (item: WishListItem) => {
    toggleCompletionMutation.mutate({
      id: item.id,
      completed: item.completed === "false",
    });
  };

  const handleDelete = (id: string) => {
    if (confirm(t('wishlist.delete_confirmation'))) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-500" />
            {t('wishlist.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground">טוען...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6" data-testid="wishlist-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-500" />
            {t('wishlist.title')}
          </CardTitle>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                size="sm" 
                data-testid="button-add-wish"
                className="flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                {t('wishlist.add_wish')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{t('wishlist.add_new_wish')}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('wishlist.wish_title')}</FormLabel>
                        <FormControl>
                          <Input 
                            {...field}
                            placeholder={t('wishlist.wish_title_placeholder')}
                            data-testid="input-wish-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('wishlist.wish_description')}</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder={t('wishlist.wish_description_placeholder')}
                            rows={3}
                            data-testid="input-wish-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsAddDialogOpen(false)}
                      data-testid="button-cancel-wish"
                    >
                      {t('wishlist.cancel')}
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createMutation.isPending}
                      data-testid="button-save-wish"
                    >
                      {createMutation.isPending ? t('wishlist.saving') : t('wishlist.save')}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {wishList.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <Heart className="w-12 h-12 mx-auto mb-4 text-pink-200" />
            <p>{t('wishlist.no_wishes_yet')}</p>
            <p className="text-sm">{t('wishlist.no_wishes_subtitle')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {wishList.map((item: WishListItem) => (
              <div
                key={item.id}
                className={`flex items-start gap-3 p-3 border rounded-lg transition-colors ${
                  item.completed === "true" 
                    ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800" 
                    : "bg-background hover-elevate"
                }`}
                data-testid={`wish-item-${item.id}`}
              >
                <Checkbox
                  checked={item.completed === "true"}
                  onCheckedChange={() => handleToggleCompletion(item)}
                  className="mt-1"
                  data-testid={`checkbox-wish-${item.id}`}
                />
                <div className="flex-1 min-w-0">
                  <h3 
                    className={`font-medium ${
                      item.completed === "true" 
                        ? "text-green-700 dark:text-green-300 line-through" 
                        : "text-foreground"
                    }`}
                    data-testid={`text-wish-title-${item.id}`}
                  >
                    {item.title}
                  </h3>
                  {item.description && (
                    <p 
                      className={`text-sm mt-1 ${
                        item.completed === "true" 
                          ? "text-green-600 dark:text-green-400" 
                          : "text-muted-foreground"
                      }`}
                      data-testid={`text-wish-description-${item.id}`}
                    >
                      {item.description}
                    </p>
                  )}
                  {item.completed === "true" && (
                    <div className="flex items-center gap-1 mt-2 text-green-600 dark:text-green-400">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-xs font-medium">{t('wishlist.completed')}</span>
                    </div>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(item.id)}
                  className="text-red-500 hover:text-red-700"
                  data-testid={`button-delete-wish-${item.id}`}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}