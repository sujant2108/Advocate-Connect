'use client';

import { useState, useMemo, Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { advocates as staticAdvocates, specializations } from '@/lib/data';
import type { Advocate } from '@/lib/types';
import AdvocateCard from '@/components/advocate-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, X, Hand } from 'lucide-react';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import { Skeleton } from '@/components/ui/skeleton';

// 👇 Inner component using useSearchParams()
function AdvocatesContent() {
  const [hasMounted, setHasMounted] = useState(false);
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [specialization, setSpecialization] = useState(searchParams.get('specialization') || 'all');
  const [experience, setExperience] = useState([0, 20]);
  const [showVerified, setShowVerified] = useState(false);
  const [location, setLocation] = useState('all');

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const firestore = useFirestore();

  const advocatesRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'advocates');
  }, [firestore]);

  const { data: firestoreAdvocates, isLoading: advocatesLoading } = useCollection<Advocate>(advocatesRef);

  const allAdvocates = useMemo(() => {
    const advocateMap = new Map<string, Advocate>();
    staticAdvocates.forEach((adv) => advocateMap.set(adv.id, adv));
    firestoreAdvocates?.forEach((adv) => advocateMap.set(adv.id, adv));
    return Array.from(advocateMap.values());
  }, [firestoreAdvocates]);

  const locations = useMemo(() => {
    const allLocations = allAdvocates.map((adv) => adv.location);
    return [...new Set(allLocations)].sort();
  }, [allAdvocates]);

  const filteredAdvocates = useMemo(() => {
    return allAdvocates.filter((advocate: Advocate) => {
      const nameMatch = advocate.name.toLowerCase().includes(searchTerm.toLowerCase());
      const specMatch = specialization === 'all' || advocate.specialization === specialization;
      const expMatch = advocate.experience >= experience[0] && advocate.experience <= experience[1];
      const verifiedMatch = !showVerified || advocate.isVerified;
      const locationMatch = location === 'all' || advocate.location === location;
      return nameMatch && specMatch && expMatch && verifiedMatch && locationMatch;
    });
  }, [searchTerm, specialization, experience, showVerified, location, allAdvocates]);

  const resetFilters = () => {
    setSearchTerm('');
    setSpecialization('all');
    setExperience([0, 20]);
    setShowVerified(false);
    setLocation('all');
  };

  const hasFilters =
    searchTerm ||
    specialization !== 'all' ||
    experience[0] !== 0 ||
    experience[1] !== 20 ||
    showVerified ||
    location !== 'all';
    
  if (!hasMounted) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1
          className="font-headline text-4xl font-bold tracking-tight text-foreground sm:text-5xl flex items-center justify-center gap-4 opacity-0 animate-fade-in-up"
          style={{ animationFillMode: 'forwards' }}
        >
          <span>Find Your Advocate</span>
          <Hand className="h-10 w-10 text-primary origin-bottom animate-wave" />
        </h1>
        <p
          className="mt-4 text-lg text-muted-foreground opacity-0 animate-fade-in-up"
          style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}
        >
          Use the filters to narrow down your search and find the perfect legal expert.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-lg border bg-card p-6 shadow-sm">
            <h3 className="flex items-center font-headline text-xl font-semibold">
              <SlidersHorizontal className="mr-2 h-5 w-5" />
              Filter Advocates
            </h3>
            <div className="mt-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="search">Search by Name</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="e.g., Mayur Gosami"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialization">Specialization</Label>
                <Select value={specialization} onValueChange={setSpecialization}>
                  <SelectTrigger id="specialization">
                    <SelectValue placeholder="All Specializations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Specializations</SelectItem>
                    {specializations.map((spec) => (
                      <SelectItem key={spec} value={spec}>
                        {spec}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger id="location">
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {locations.map((loc) => (
                      <SelectItem key={loc} value={loc}>
                        {loc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience">
                  Years of Experience: {experience[0]} - {experience[1]}+
                </Label>
                <Slider id="experience" min={0} max={20} step={1} value={experience} onValueChange={setExperience} />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="verified">Show Verified Only</Label>
                <Switch id="verified" checked={showVerified} onCheckedChange={setShowVerified} />
              </div>

              {hasFilters && (
                <Button variant="ghost" onClick={resetFilters} className="w-full">
                  <X className="mr-2 h-4 w-4" /> Reset Filters
                </Button>
              )}
            </div>
          </div>
        </aside>

        <main className="lg:col-span-3">
          {advocatesLoading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Skeleton className="h-72 w-full" />
              <Skeleton className="h-72 w-full" />
              <Skeleton className="h-72 w-full" />
              <Skeleton className="h-72 w-full" />
            </div>
          ) : filteredAdvocates.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredAdvocates.map((advocate) => (
                <AdvocateCard key={advocate.id} advocate={advocate} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-card p-12 text-center h-full">
              <p className="text-xl font-semibold">No Advocates Found</p>
              <p className="mt-2 text-muted-foreground">Try adjusting your search filters to find more results.</p>
              <Button variant="outline" onClick={resetFilters} className="mt-4">
                Clear All Filters
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// 👇 Wrap useSearchParams() usage inside Suspense
export default function AdvocatesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading advocates...</div>}>
      <AdvocatesContent />
    </Suspense>
  );
}
