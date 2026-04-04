
'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { advocates, specializations } from '@/lib/data';
import AdvocateCard from '@/components/advocate-card';
import { ArrowRight, Scale, Search, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { ClientYear } from '@/components/client-year';
import { useMemo } from 'react';

export default function Home() {
  const featuredAdvocates = useMemo(() => {
    return advocates
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
  }, []);

  return (
    <div className="flex flex-col gap-16 md:gap-24">
      <section className="py-20 sm:py-32 bg-gradient-to-r from-blue-50 via-purple-50 to-indigo-50 [background-size:200%_200%] animate-gradient-move">
        <div className="container mx-auto px-4 text-center">
          <Scale className="mx-auto h-12 w-12 text-primary" />
          <h1 className="mt-4 font-headline text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
            Find Your Legal Advocate
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            Connect with trusted, reviewed, and verified legal professionals
            across the country.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-x-6">
            <Button asChild size="lg">
              <Link href="/advocates">
                <Search className="mr-2 h-5 w-5" />
                Find an Advocate
              </Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href="/recommendations">
                AI Recommendations
                <Sparkles className="ml-2 h-5 w-5 text-accent" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4">
        <h2 className="font-headline text-3xl font-bold text-center">
          Our Top Rated Advocates
        </h2>
        <p className="mt-2 text-center text-muted-foreground">
          Professionals with outstanding client reviews and proven expertise.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {featuredAdvocates.map((advocate) => (
            <AdvocateCard key={advocate.id} advocate={advocate} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Button asChild variant="outline">
            <Link href="/advocates">
              View All Advocates <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
      
      <section className="container mx-auto px-4">
         <h2 className="font-headline text-3xl font-bold text-center">
          Explore Legal Specializations
        </h2>
        <p className="mt-2 text-center text-muted-foreground">
          Find an expert in the specific area of law you need.
        </p>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {specializations.map((spec) => (
            <Link href={`/advocates?specialization=${encodeURIComponent(spec)}`} key={spec}>
               <Card className="hover:bg-secondary hover:shadow-lg transition-all duration-300 group">
                <CardContent className="p-6 flex items-center justify-between">
                  <span className="font-semibold">{spec}</span>
                   <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <footer className="bg-secondary py-12 mt-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; <ClientYear /> Advocate Connect. All rights reserved.</p>
          <p className="mt-2 text-sm">Created by Sujan Tandale</p>
        </div>
      </footer>
    </div>
  );
}
