
'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Advocate } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StarRating } from '@/components/star-rating';
import { MapPin, Briefcase, CheckCircle, ListPlus } from 'lucide-react';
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

  const isInWishlist = userProfile?.wishlistAdvocates?.includes(advocate.id);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user || !userProfileRef) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'You must be logged in to manage your wishlist.',
      });
      return;
    }

    const action = isInWishlist ? 'remove' : 'add';
    const advocateData = {
        wishlistAdvocates: action === 'add' ? arrayUnion(advocate.id) : arrayRemove(advocate.id)
    };

    updateDocumentNonBlocking(userProfileRef, advocateData);
    
    toast({
        title: action === 'add' ? "Added to Wishlist" : "Removed from Wishlist",
        description: `${advocate.name} has been ${action === 'add' ? 'added to' : 'removed from'} your wishlist.`,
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
        
        {user && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleWishlist}
            className="rounded-full"
          >
            <ListPlus className={cn("h-6 w-6", isInWishlist ? 'text-primary' : 'text-muted-foreground')} />
            <span className="sr-only">Add to Wishlist</span>
          </Button>
        )}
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
