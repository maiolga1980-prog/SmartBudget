import { useState } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Link as LinkIcon } from "lucide-react";

interface ObjectUploaderProps {
  onImageUrlChange?: (imageUrl: string | null) => void;
  onLinkChange?: (linkUrl: string, linkTitle: string) => void;
  showImageUpload?: boolean;
  showLinkInput?: boolean;
  buttonClassName?: string;
  imageUrl?: string;
  linkUrl?: string;
  linkTitle?: string;
}

/**
 * A simplified file upload component for goal images and links
 */
export function ObjectUploader({
  onImageUrlChange,
  onLinkChange,
  showImageUpload = true,
  showLinkInput = true,
  buttonClassName,
  imageUrl = "",
  linkUrl = "",
  linkTitle = "",
}: ObjectUploaderProps) {
  const { t } = useTranslation();
  const [localImageUrl, setLocalImageUrl] = useState(imageUrl);
  const [localLinkUrl, setLocalLinkUrl] = useState(linkUrl);
  const [localLinkTitle, setLocalLinkTitle] = useState(linkTitle);
  const [isUploading, setIsUploading] = useState(false);
  
  // Function to trigger file input click
  const triggerFileInput = () => {
    const fileInput = document.getElementById('image-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // Get upload URL from backend
      const response = await fetch('/api/objects/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadURL } = await response.json();

      // Upload file directly to object storage
      const uploadResponse = await fetch(uploadURL, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }

      // Set ACL policy for public access
      const normalizeResponse = await fetch('/api/objects/normalize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl: uploadURL,
        }),
      });

      if (!normalizeResponse.ok) {
        throw new Error('Failed to set image permissions');
      }

      const { objectPath } = await normalizeResponse.json();
      const fullImageUrl = `${window.location.origin}${objectPath}`;
      
      setLocalImageUrl(fullImageUrl);
      onImageUrlChange?.(fullImageUrl);
    } catch (error) {
      console.error('Upload error:', error);
      alert(t('object_uploader.upload_error'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleLinkChange = (url: string, title: string) => {
    setLocalLinkUrl(url);
    setLocalLinkTitle(title);
    onLinkChange?.(url, title);
  };

  return (
    <div className="space-y-4">
      {showImageUpload && (
        <div className="space-y-2">
          <Label htmlFor="image-upload">{t('object_uploader.goal_image')}</Label>
          <div className="flex items-center gap-2">
            <Input
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={isUploading}
              className="flex-1"
              data-testid="input-file-upload"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              onClick={triggerFileInput}
              className={buttonClassName}
              data-testid="button-upload"
            >
              <Upload className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {isUploading ? t('object_uploader.uploading') : t('object_uploader.upload')}
            </Button>
          </div>
          {localImageUrl && (
            <div className="mt-2">
              <img 
                src={localImageUrl} 
                alt={t('object_uploader.goal_image_alt')} 
                className="w-20 h-20 object-cover rounded-lg border"
              />
            </div>
          )}
        </div>
      )}

      {showLinkInput && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <LinkIcon className="w-4 h-4" />
            <Label>{t('object_uploader.relevant_link')}</Label>
          </div>
          <div className="space-y-2">
            <Input
              placeholder={t('object_uploader.url_placeholder')}
              value={localLinkUrl}
              onChange={(e) => handleLinkChange(e.target.value, localLinkTitle)}
              type="url"
            />
            <Input
              placeholder={t('object_uploader.title_placeholder')}
              value={localLinkTitle}
              onChange={(e) => handleLinkChange(localLinkUrl, e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
}