'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { advocates, specializations } from '@/lib/data';
import AdvocateCard from '@/components/advocate-card';
import { ArrowRight, Scale, Search, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { ClientYear } from '@/components/client-year';
import { useMemo, useRef, useState, useEffect } from 'react';
import Autoplay from "embla-carousel-autoplay"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';

export default function Home() {
  const featuredAdvocates = useMemo(() => {
    return advocates
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 6);
  }, []);

  const [api, setApi] = useState<CarouselApi>();
  const plugin = useRef(
    Autoplay({ delay: 3000, stopOnInteraction: true, stopOnMouseEnter: true })
  );

  useEffect(() => {
    if (!api) {
      return
    }

    const onPointerDown = () => {
      const autoplay = api.plugins().autoplay
      if (!autoplay) return

      // Autoplay is stopped by `stopOnInteraction`. We'll restart it after a delay.
      setTimeout(() => {
        const autoplay = api.plugins().autoplay
        if (autoplay) {
          (autoplay as any).play()
        }
      }, 2000)
    }

    api.on('pointerDown', onPointerDown)

    return () => {
      api.off('pointerDown', onPointerDown)
    }
  }, [api])


  return (
    <div className="flex flex-col gap-12 md:gap-16 pb-12">
      <section className="py-12 sm:py-20">
        <div className="container mx-auto px-4 text-center">
          <Scale className="mx-auto h-12 w-12 text-primary" />
          <h1 className="mt-4 font-headline text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
            Find Your Legal Advocate
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            Connect with trusted, reviewed, and verified legal professionals
            across the country.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-x-2">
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
        <div className="mt-10">
          <Carousel
            setApi={setApi}
            plugins={[plugin.current]}
            opts={{
              align: 'start',
              loop: true,
            }}
            className="w-full max-w-xs sm:max-w-xl md:max-w-2xl lg:max-w-4xl xl:max-w-6xl mx-auto"
          >
            <CarouselContent className="-ml-4">
              {featuredAdvocates.map((advocate) => (
                <CarouselItem key={advocate.id} className="pl-4 md:basis-1/2 lg:basis-1/3 group">
                  <div className="p-1 h-full transition-transform duration-300 ease-in-out group-hover:scale-105">
                    <AdvocateCard advocate={advocate} />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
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

    </div>
  );
}
