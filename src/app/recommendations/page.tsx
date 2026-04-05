'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { getPersonalizedAdvocateRecommendations } from '@/ai/flows/personalized-advocate-recommendations';
import { getAllReviewsAsString, advocates } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Sparkles, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type Inputs = {
  legalNeeds: string;
};

export default function RecommendationsPage() {
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<Inputs>();

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    setIsLoading(true);
    setError(null);
    setRecommendation(null);
    
    try {
      // In a real application, pastReviews would be specific to the user.
      // For this demo, we're using all reviews as a proxy.
      const pastReviews = getAllReviewsAsString();
      
      // Provide the list of available advocates to the AI flow
      const availableAdvocates = advocates.map(adv => 
        `Name: ${adv.name}, Specialization: ${adv.specialization}, Experience: ${adv.experience} years, Location: ${adv.location}, Bio: ${adv.bio}`
      ).join('\n---\n');

      const result = await getPersonalizedAdvocateRecommendations({
        legalNeeds: data.legalNeeds,
        pastReviews: pastReviews,
        availableAdvocates: availableAdvocates,
      });

      setRecommendation(result.advocateRecommendations);
    } catch (e) {
      console.error(e);
      setError('An error occurred while generating recommendations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <div className="text-center mb-10">
          <Sparkles
            className="mx-auto h-12 w-12 text-accent opacity-0 animate-fade-in-up"
            style={{ animationFillMode: 'forwards' }}
          />
          <h1
            className="mt-4 font-headline text-4xl font-bold tracking-tight text-foreground sm:text-5xl opacity-0 animate-fade-in-up"
            style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}
          >
            Personalized AI Recommendations
          </h1>
          <p
            className="mt-4 text-lg text-muted-foreground opacity-0 animate-fade-in-up"
            style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}
          >
            Describe your legal situation, and our AI will suggest suitable advocates based on their expertise and past client reviews.
          </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Describe Your Needs</CardTitle>
          <CardDescription>The more detail you provide, the better the recommendation.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="legal-needs">Your Legal Situation</Label>
              <Textarea
                id="legal-needs"
                placeholder="e.g., 'I am starting a small business and need help with company registration and drafting initial contracts. I prefer someone with experience in the tech startup scene.'"
                rows={6}
                {...register('legalNeeds', { required: 'This field is required.' })}
              />
              {errors.legalNeeds && <p className="text-sm font-medium text-destructive">{errors.legalNeeds.message}</p>}
            </div>
            <Button type="submit" disabled={isLoading} size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                 <>
                  <Sparkles className="mr-2 h-4 w-4" />
                   Get Recommendations
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
      
      {error && (
        <Alert variant="destructive" className="mt-8">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {recommendation && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
                 <Sparkles className="h-6 w-6 text-primary"/>
                AI-Powered Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-stone dark:prose-invert max-w-none text-foreground">
                <p className="whitespace-pre-line">{recommendation}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
