
'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Advocate } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StarRating } from '@/components/star-rating';
import { MapPin, Briefcase, CheckCircle, ListPlus, Heart } from 'lucide-react';
import { useUser, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import type { UserProfile } from '@/lib/types';
import { cn } from "@/lib/utils";
import { useToast } from '@/hooks/use-toast';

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

  const isFavorite = userProfile?.favoriteAdvocates?.includes(advocate.id);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user || !userProfileRef) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'You must be logged in to manage your favorites.',
      });
      return;
    }

    const updateData = {
      favoriteAdvocates: isFavorite ? arrayRemove(advocate.id) : arrayUnion(advocate.id),
    };

    updateDocumentNonBlocking(userProfileRef, updateData);

    toast({
      title: isFavorite ? 'Removed from Favorites' : 'Added to Favorites',
      description: `${advocate.name} has been ${isFavorite ? 'removed from' : 'added to'} your favorites.`,
    });
  };


  return (
    <Link href={`/advocates/${advocate.id}`} className="block h-full group">
      <Card className="group flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-105">
        <CardHeader className="flex flex-row items-start gap-4 p-4">
          <Image
            src={advocate.avatarUrl}
            alt={`Portrait of ${advocate.name}`}
            width={80}
            height={80}
            onContextMenu={(e) => e.preventDefault()}
            className="rounded-full border-2 border-primary/20 pointer-events-none object-cover"
            data-ai-hint="advocate portrait"
          />
          <div className="flex-1">
            <CardTitle className="font-headline text-xl group-hover:underline">
              {advocate.name}
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <StarRating rating={advocate.rating} />
              <span className="text-sm text-muted-foreground">({advocate.reviewCount} reviews)</span>
            </div>
          </div>
          
          {user && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleToggleFavorite}
              className="rounded-full relative z-10"
              aria-label="Toggle Favorite"
            >
              <Heart className={cn("h-6 w-6", isFavorite ? 'text-red-500 fill-red-500' : 'text-muted-foreground')} />
              <span className="sr-only">Add to Favorites</span>
            </Button>
          )}
        </CardHeader>
        <CardContent className="flex-grow p-4 pt-0">
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {advocate.bio}
          </p>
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
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <div className="flex items-center justify-between w-full">
              <div className='text-sm font-semibold text-primary group-hover:underline'>View Profile</div>
              {advocate.isVerified ? (
                  <Badge variant="secondary" className="items-center gap-1 bg-accent/10 text-accent border-accent/20">
                      <CheckCircle className="h-3 w-3" />
                      Verified
                  </Badge>
              ) : (
                  <Badge variant="secondary" className="items-center gap-1 bg-primary/10 text-primary border-primary/20">
                      <Briefcase className="h-3 w-3" />
                      In Practice
                  </Badge>
              )}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
