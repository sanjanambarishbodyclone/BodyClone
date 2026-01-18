import { useRef, useState } from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface HumanBodyAvatarProps {
  userId: string;
  avatarUrl: string | null;
  userName: string;
  onAvatarUpdate: (url: string) => void;
}

const HumanBodyAvatar = ({ userId, avatarUrl, userName, onAvatarUpdate }: HumanBodyAvatarProps) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !userId) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${userId}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: urlData.publicUrl })
        .eq('id', userId);

      if (updateError) throw updateError;

      onAvatarUpdate(urlData.publicUrl);
      toast.success('Avatar updated successfully!');
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      toast.error('Failed to upload avatar');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAvatar = async () => {
    if (!avatarUrl || !userId) return;
    
    try {
      setUploading(true);
      
      // Extract the file path from the URL
      const filePath = avatarUrl.split('/').pop();
      if (!filePath) throw new Error('Invalid avatar URL');
      
      // Delete from storage
      const { error: deleteError } = await supabase.storage
        .from('avatars')
        .remove([filePath]);
        
      if (deleteError) throw deleteError;
      
      // Update profile to remove avatar_url
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', userId);
        
      if (updateError) throw updateError;
      
      onAvatarUpdate('');
      toast.success('Avatar removed successfully');
    } catch (error) {
      console.error('Error deleting avatar:', error);
      toast.error('Failed to remove avatar');
    } finally {
      setUploading(false);
      setShowDeleteDialog(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Human body silhouette container */}
      <div className="relative w-40 h-64 lg:w-48 lg:h-80 group">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-info/10 to-transparent rounded-t-[100px] blur-xl opacity-50" />
        
        {/* Human body silhouette shape */}
        <div className="relative w-full h-full bg-gradient-to-b from-muted/80 to-muted/40 rounded-t-[80px] border-2 border-dashed border-primary/30 overflow-hidden flex items-center justify-center backdrop-blur-sm">
          {avatarUrl ? (
            <img 
              src={avatarUrl} 
              alt={userName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-muted-foreground">
              {/* Human silhouette SVG */}
              <svg 
                viewBox="0 0 100 180" 
                className="w-24 h-40 lg:w-32 lg:h-52 text-primary/30"
                fill="currentColor"
              >
                {/* Head */}
                <ellipse cx="50" cy="20" rx="18" ry="20" />
                {/* Neck */}
                <rect x="44" y="38" width="12" height="12" />
                {/* Torso */}
                <path d="M25 50 L75 50 L80 100 L70 140 L30 140 L20 100 Z" />
                {/* Left arm */}
                <path d="M25 50 L10 55 L5 95 L15 100 L20 65 L25 55" />
                {/* Right arm */}
                <path d="M75 50 L90 55 L95 95 L85 100 L80 65 L75 55" />
                {/* Left leg */}
                <path d="M30 140 L25 180 L40 180 L42 145" />
                {/* Right leg */}
                <path d="M70 140 L75 180 L60 180 L58 145" />
              </svg>
              <span className="text-xs mt-2">Upload your photo</span>
            </div>
          )}
          
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300" />
        </div>

        {/* Upload button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="absolute bottom-4 right-4 w-12 h-12 bg-primary rounded-full border-4 border-background flex items-center justify-center hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50 shadow-lg hover:scale-110"
        >
          {uploading ? (
            <Loader2 className="w-5 h-5 text-primary-foreground animate-spin" />
          ) : (
            <Camera className="w-5 h-5 text-primary-foreground" />
          )}
        </button>

        {/* Delete button - only show if avatar exists */}
        {avatarUrl && (
          <button
            onClick={() => setShowDeleteDialog(true)}
            disabled={uploading}
            className="absolute bottom-4 left-4 w-10 h-10 bg-destructive/90 rounded-full border-4 border-background flex items-center justify-center hover:bg-destructive transition-all cursor-pointer disabled:opacity-50 shadow-lg hover:scale-110"
          >
            <Trash2 className="w-4 h-4 text-destructive-foreground" />
          </button>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarUpload}
          className="hidden"
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Avatar</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove your avatar? This will revert to the default silhouette.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteAvatar}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default HumanBodyAvatar;
