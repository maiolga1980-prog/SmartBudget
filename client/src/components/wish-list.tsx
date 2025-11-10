import { useState } from "react";
import React from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Plus, Check, X, Heart, Star, Edit2 } from "lucide-react";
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
  imageUrl: z.string().nullable(),
  linkUrl: z.string().nullable(),
  linkTitle: z.string().nullable(),
  showInVisionBoard: z.enum(["true", "false"]).optional(),
});

type WishListFormData = z.infer<typeof wishListSchema>;

interface WishListProps {
  onOpenAddDialog?: () => void;
  isAddDialogOpen?: boolean;
  setIsAddDialogOpen?: (open: boolean) => void;
}

export function WishList({ onOpenAddDialog, isAddDialogOpen: externalIsAddDialogOpen, setIsAddDialogOpen: externalSetIsAddDialogOpen }: WishListProps = {}) {
  const { t } = useGenderedTranslation();
  const [internalIsAddDialogOpen, setInternalIsAddDialogOpen] = useState(false);
  const [editingWish, setEditingWish] = useState<WishListItem | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Use external state if provided, otherwise use internal state
  const isAddDialogOpen = externalIsAddDialogOpen ?? internalIsAddDialogOpen;
  const setIsAddDialogOpen = externalSetIsAddDialogOpen ?? setInternalIsAddDialogOpen;

  const form = useForm<WishListFormData>({
    resolver: zodResolver(wishListSchema),
    defaultValues: {
      title: "",
      description: "",
      imageUrl: null,
      linkUrl: null,
      linkTitle: null,
      showInVisionBoard: "true",
    },
  });

  // Query for wish list items
  const { data: wishList = [], isLoading } = useQuery<WishListItem[]>({
    queryKey: ['/api/wishlist'],
  });

  // Create wish list item mutation
  const createMutation = useMutation({
    mutationFn: async (data: InsertWishListItem) => {
      const response = await apiRequest('POST', '/api/wishlist', data);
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
      const response = await apiRequest('PUT', `/api/wishlist/${id}`, { completed: completed ? "true" : "false" });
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

  // Update wish list item mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertWishListItem> }) => {
      const response = await apiRequest('PUT', `/api/wishlist/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
      setIsEditDialogOpen(false);
      setEditingWish(null);
      form.reset();
      toast({
        title: t('wishlist.wish_updated'),
        description: t('wishlist.wish_updated_desc'),
      });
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
      const response = await apiRequest('DELETE', `/api/wishlist/${id}`);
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

  const handleImageUrlChange = (imageUrl: string | null) => {
    form.setValue("imageUrl", imageUrl);
  };

  const handleLinkChange = (linkUrl: string, linkTitle: string) => {
    form.setValue("linkUrl", linkUrl || null);
    form.setValue("linkTitle", linkTitle || null);
  };

  const onSubmit = (data: WishListFormData) => {
    if (editingWish) {
      // Update existing wish
      updateMutation.mutate({
        id: editingWish.id,
        data: {
          title: data.title,
          description: data.description || undefined,
          imageUrl: data.imageUrl ?? undefined,
          linkUrl: data.linkUrl ?? undefined,
          linkTitle: data.linkTitle ?? undefined,
          showInVisionBoard: data.showInVisionBoard || "true",
        },
      });
    } else {
      // Create new wish
      createMutation.mutate({
        title: data.title,
        description: data.description || undefined,
        imageUrl: data.imageUrl ?? undefined,
        linkUrl: data.linkUrl ?? undefined,
        linkTitle: data.linkTitle ?? undefined,
        showInVisionBoard: data.showInVisionBoard || "true",
      });
    }
  };

  const handleToggleCompletion = (item: WishListItem) => {
    toggleCompletionMutation.mutate({
      id: item.id,
      completed: item.completed === "false",
    });
  };

  const handleEdit = (item: WishListItem) => {
    setEditingWish(item);
    form.reset({
      title: item.title,
      description: item.description || "",
      imageUrl: item.imageUrl || null,
      linkUrl: item.linkUrl || null,
      linkTitle: item.linkTitle || null,
      showInVisionBoard: item.showInVisionBoard || "true",
    });
    setIsEditDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm(t('wishlist.delete_confirmation'))) {
      deleteMutation.mutate(id);
    }
  };

  const handleDialogChange = (open: boolean, isEditMode: boolean) => {
    if (!open) {
      // Only reset when closing
      if (isEditMode) {
        setIsEditDialogOpen(false);
        setEditingWish(null);
      } else {
        setIsAddDialogOpen(false);
      }
      form.reset();
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div data-testid="wishlist-section">
      {/* Add Dialog - Controlled externally but kept for compatibility */}
      <Dialog open={isAddDialogOpen} onOpenChange={(open) => handleDialogChange(open, false)}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-gray-900">
          <DialogHeader>
            <DialogTitle>{t('wishlist.add_new_wish')}</DialogTitle>
            <DialogDescription>
              {t('wishlist.add_new_wish_description')}
            </DialogDescription>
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
              <ObjectUploader
                onImageUrlChange={handleImageUrlChange}
                onLinkChange={handleLinkChange}
                imageUrl={form.watch("imageUrl") || ""}
                linkUrl={form.watch("linkUrl") || ""}
                linkTitle={form.watch("linkTitle") || ""}
              />
              <FormField
                control={form.control}
                name="showInVisionBoard"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200 dark:border-purple-800">
                    <FormControl>
                      <Checkbox
                        checked={field.value === "true"}
                        onCheckedChange={(checked) => field.onChange(checked ? "true" : "false")}
                        data-testid="checkbox-wish-show-in-vision-board"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-base font-semibold text-foreground cursor-pointer">
                        ✨ {t('vision_board.show_in_board', 'הצג בלוח המשאלות')}
                      </FormLabel>
                      <p className="text-sm text-muted-foreground">
                        {t('wishlist.vision_board_description', 'המשאלה תוצג בלוח החזון השנתי שלך')}
                      </p>
                    </div>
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

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={(open) => handleDialogChange(open, true)}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-gray-900">
          <DialogHeader>
            <DialogTitle>{t('wishlist.edit_wish')}</DialogTitle>
            <DialogDescription>
              {t('wishlist.edit_wish_description')}
            </DialogDescription>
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
                        data-testid="input-edit-wish-title"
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
                        data-testid="input-edit-wish-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <ObjectUploader
                onImageUrlChange={handleImageUrlChange}
                onLinkChange={handleLinkChange}
                imageUrl={form.watch("imageUrl") || ""}
                linkUrl={form.watch("linkUrl") || ""}
                linkTitle={form.watch("linkTitle") || ""}
              />
              <FormField
                control={form.control}
                name="showInVisionBoard"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200 dark:border-purple-800">
                    <FormControl>
                      <Checkbox
                        checked={field.value === "true"}
                        onCheckedChange={(checked) => field.onChange(checked ? "true" : "false")}
                        data-testid="checkbox-edit-wish-show-in-vision-board"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-base font-semibold text-foreground cursor-pointer">
                        ✨ {t('vision_board.show_in_board', 'הצג בלוח המשאלות')}
                      </FormLabel>
                      <p className="text-sm text-muted-foreground">
                        {t('wishlist.vision_board_description', 'המשאלה תוצג בלוח החזון השנתי שלך')}
                      </p>
                    </div>
                  </FormItem>
                )}
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                  data-testid="button-cancel-edit-wish"
                >
                  {t('wishlist.cancel')}
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateMutation.isPending}
                  data-testid="button-update-wish"
                >
                  {updateMutation.isPending ? t('wishlist.saving') : t('wishlist.update')}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Wish List Content */}
      {wishList.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-muted-foreground/20 rounded-lg">
          <Heart className="w-16 h-16 mx-auto mb-4 text-pink-400" />
          <p className="text-lg font-medium text-foreground mb-2">{t('wishlist.no_wishes_yet')}</p>
          <p className="text-muted-foreground">{t('wishlist.no_wishes_subtitle')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wishList.map((item: WishListItem) => (
            <Card
              key={item.id}
              className={`relative overflow-hidden ${
                item.completed === "true" 
                  ? "bg-green-50/50 dark:bg-green-950/10 border-green-200 dark:border-green-800" 
                  : "hover-elevate"
              }`}
              data-testid={`wish-item-${item.id}`}
            >
              {item.imageUrl && (
                <div className="relative w-full h-48 overflow-hidden">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title}
                    className="w-full h-full object-cover"
                    data-testid={`img-wish-${item.id}`}
                  />
                </div>
              )}
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={item.completed === "true"}
                    onCheckedChange={() => handleToggleCompletion(item)}
                    className="mt-1"
                    data-testid={`checkbox-wish-${item.id}`}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 
                      className={`font-semibold text-base ${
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
                            ? "text-green-600/80 dark:text-green-400/80" 
                            : "text-muted-foreground"
                        }`}
                        data-testid={`text-wish-description-${item.id}`}
                      >
                        {item.description}
                      </p>
                    )}
                    {item.linkUrl && (
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline mt-2 inline-block"
                        data-testid={`link-wish-${item.id}`}
                      >
                        {item.linkTitle || item.linkUrl}
                      </a>
                    )}
                    {item.completed === "true" && (
                      <div className="flex items-center gap-1 mt-3 text-green-600 dark:text-green-400">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-xs font-medium">{t('wishlist.completed')}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(item)}
                      className="text-muted-foreground hover:text-blue-500 h-8 w-8"
                      data-testid={`button-edit-wish-${item.id}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(item.id)}
                      className="text-muted-foreground hover:text-red-500 h-8 w-8"
                      data-testid={`button-delete-wish-${item.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}