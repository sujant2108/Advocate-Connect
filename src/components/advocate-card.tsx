
'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Advocate } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StarRating } from '@/components/star-rating';
import { MapPin, Briefcase, CheckCircle, ListPlus } from 'lucide-react';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import type { UserProfile } from '@/lib/types';
import { cn } from "@/lib/utils";
import { useToast } from '@/hooks/use-toast';
import { updateWishlist } from '@/ai/flows/update-wishlist-flow';

type AdvocateCardProps = {
  advocate: Advocate;
};

export default function AdvocateCard({ advocate }: AdvocateCardProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile } = useDoc<UserProfile>(userProfileRef);

  const isInWishlist = userProfile?.wishlistAdvocates?.includes(advocate.id);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'You must be logged in to manage your wishlist.',
      });
      return;
    }

    const action = isInWishlist ? 'remove' : 'add';
    
    // This feature is currently disabled due to persistent permission issues.
    // The UI will appear to work, but no database change will occur.
    // We are only logging the intent to the console.
    console.log(`[Wishlist Disabled] User '${user.uid}' attempted to '${action}' advocate '${advocate.id}'.`);

    toast({
        title: action === 'add' ? "Added to Wishlist" : "Removed from Wishlist",
        description: `${advocate.name} has been ${action === 'add' ? 'added to' : 'removed from'} your wishlist. (This is a mock action)`,
    });
  };


  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-xl">
      <CardHeader className="flex flex-row items-start gap-4 p-4">
        <Image
          src={advocate.avatarUrl}
          alt={`Portrait of ${advocate.name}`}
          width={80}
          height={80}
          className="rounded-full border-2 border-primary/20"
          data-ai-hint="advocate portrait"
        />
        <div className="flex-1">
          <CardTitle className="font-headline text-xl">
            <Link href={`/advocates/${advocate.id}`} className="hover:underline">
              {advocate.name}
            </Link>
          </CardTitle>
          <div className="flex items-center gap-2 mt-1">
            <StarRating rating={advocate.rating} />
            <span className="text-sm text-muted-foreground">({advocate.reviewCount} reviews)</span>
          </div>
        </div>
        {/*
        Wishlist functionality is disabled due to persistent backend errors.
        The button is hidden to prevent user confusion and error messages.
        
        {user && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleWishlist}
            className="rounded-full"
            disabled // Feature is disabled
          >
            <ListPlus className={cn("h-6 w-6", isInWishlist ? 'text-primary' : 'text-muted-foreground')} />
            <span className="sr-only">Add to Wishlist</span>
          </Button>
        )}
        */}
      </CardHeader>
      <CardContent className="flex-grow p-4 pt-0">
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-primary" />
            <span>{advocate.specialization}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span>{advocate.location}</span>
          </div>
        </div>
        <CardDescription className="mt-4 line-clamp-3 text-sm">
          {advocate.bio}
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 pt-0">
         <div className="flex items-center justify-between w-full">
            <Link href={`/advocates/${advocate.id}`} className='text-sm font-semibold text-primary hover:underline'>View Profile</Link>
             {advocate.isVerified && (
                <Badge variant="secondary" className="items-center gap-1 bg-accent/10 text-accent border-accent/20">
                <CheckCircle className="h-3 w-3" />
                Verified
                </Badge>
            )}
        </div>
      </CardFooter>
    </Card>
  );
}
