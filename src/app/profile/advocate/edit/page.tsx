
'use client';

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useEffect, useState } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { specializations } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast";
import { User, Briefcase, Phone, Mail, Globe, Landmark, Loader2, ShieldCheck, Camera } from "lucide-react";
import { useFirestore, useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import type { Advocate } from "@/lib/types";
import { Switch } from "@/components/ui/switch";

const profileFormSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters."),
  gender: z.string({ required_error: "Please select a gender." }),
  barCouncilId: z.string().min(1, "Bar Council ID is required."),
  location: z.string().min(2, "Location is required."),
  experience: z.coerce.number().min(0, "Experience can't be negative."),
  specialization: z.string({required_error: "Please select a specialization."}),
  bio: z.string().max(500, "Bio must not exceed 500 characters.").min(20, "Bio should be at least 20 characters."),
  phone: z.string().min(10, "Please enter a valid phone number."),
  email: z.string().email("Please enter a valid email address."),
  website: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
  isExperienced: z.boolean().default(false),
  avatar: z.any().optional(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

export default function EditAdvocateProfilePage() {
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const [advocateProfile, setAdvocateProfile] = useState<Advocate | null>(null);
  const [advocateDocId, setAdvocateDocId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
        fullName: "",
        barCouncilId: "",
        location: "",
        experience: 0,
        bio: "",
        phone: "",
        email: "",
        website: "",
        isExperienced: false,
    },
  });

  useEffect(() => {
    if (user && firestore) {
      const fetchAdvocateProfile = async () => {
        setIsLoading(true);
        const advocatesRef = collection(firestore, 'advocates');
        const q = query(advocatesRef, where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const advocateDoc = querySnapshot.docs[0];
          const data = advocateDoc.data() as Advocate;
          setAdvocateProfile(data);
          setAdvocateDocId(advocateDoc.id);
          setAvatarPreview(data.avatarUrl);

          // Populate the form with existing data
          form.reset({
            fullName: data.name,
            gender: data.gender,
            barCouncilId: data.barCouncilId,
            location: data.location,
            experience: data.experience,
            specialization: data.specialization,
            bio: data.bio,
            phone: data.contact.phone,
            email: data.contact.email,
            website: data.contact.website || '',
            isExperienced: data.isVerified,
          });

        } else {
          toast({
            title: "Not Found",
            description: "No advocate profile found for your account.",
            variant: "destructive",
          });
          router.push('/profile');
        }
        setIsLoading(false);
      };

      fetchAdvocateProfile();
    } else if (!isUserLoading) {
        setIsLoading(false);
    }
  }, [user, firestore, isUserLoading, form, router, toast]);

  async function onSubmit(data: ProfileFormValues) {
    if (!firestore || !advocateDocId) {
        toast({
            title: "Error",
            description: "Could not update profile. Please try again.",
            variant: "destructive",
        });
        return;
    }

    const advocateDocRef = doc(firestore, 'advocates', advocateDocId);
    
    const updatedAdvocateData: Partial<Advocate> = {
        name: data.fullName,
        gender: data.gender as 'Male' | 'Female',
        barCouncilId: data.barCouncilId,
        location: data.location,
        experience: data.experience,
        specialization: data.specialization,
        bio: data.bio,
        contact: {
            phone: data.phone,
            email: data.email,
            website: data.website || '',
        },
        isVerified: data.isExperienced,
        verificationStatus: data.isExperienced ? 'Verified' : 'Pending',
        avatarUrl: avatarPreview || advocateProfile?.avatarUrl,
    };

    try {
        await updateDoc(advocateDocRef, updatedAdvocateData);
        toast({
          title: "Profile Updated!",
          description: "Your advocate profile has been successfully updated.",
        });
        router.push('/profile');
    } catch (error: any) {
        toast({
          title: "Update Failed",
          description: error.message || "An unexpected error occurred.",
          variant: "destructive",
        });
    }
  }

  if (isLoading || isUserLoading) {
    return (
        <div className="container mx-auto max-w-4xl px-4 py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            <p className="mt-4">Loading your profile...</p>
        </div>
    );
  }

  if (!user) {
    return (
        <div className="container mx-auto max-w-md px-4 py-12">
             <Alert>
                <AlertTitle>Authentication Required</AlertTitle>
                <AlertDescription>
                You must be logged in to edit an advocate profile.
                </AlertDescription>
            </Alert>
        </div>
    )
  }
  
    if (!advocateProfile) {
    return (
        <div className="container mx-auto max-w-md px-4 py-12">
             <Alert>
                <AlertTitle>No Profile Found</AlertTitle>
                <AlertDescription>
                We could not find an advocate profile associated with your account.
                </AlertDescription>
            </Alert>
        </div>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Edit Your Advocate Profile</CardTitle>
          <CardDescription>
            Update your information below. Your changes will be live immediately.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-4">
                 <h3 className="font-headline text-xl font-semibold border-b pb-2">Personal & Verification</h3>
                 <FormField
                    control={form.control}
                    name="avatar"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Profile Picture</FormLabel>
                        <FormControl>
                            <div className="flex items-center gap-4">
                                <label
                                htmlFor="avatar-upload"
                                className="relative cursor-pointer group"
                                >
                                <Image
                                    src={avatarPreview || 'https://picsum.photos/seed/placeholder/96/96'}
                                    alt="Avatar Preview"
                                    width={96}
                                    height={96}
                                    className="rounded-full object-cover transition-opacity group-hover:opacity-70"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Camera className="h-8 w-8 text-white" />
                                </div>
                                </label>
                                <Input
                                id="avatar-upload"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                    setAvatarPreview(URL.createObjectURL(file));
                                    field.onChange(file);
                                    }
                                }}
                                />
                            </div>
                        </FormControl>
                        <FormDescription>
                          Add profile image
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                 <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="e.g., John M. Doe" {...field} className="pl-10" />
                            </div>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                 <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select your gender" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="Male">Male</SelectItem>
                                <SelectItem value="Female">Female</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="barCouncilId"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Bar Council ID</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="e.g., MAHA/1234/2024" {...field} className="pl-10" />
                            </div>
                        </FormControl>
                        <FormDescription>Your official ID from the state bar council for verification.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
              </div>

               <div className="space-y-4">
                 <h3 className="font-headline text-xl font-semibold border-b pb-2">Professional Details</h3>
                 <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="e.g., New York, NY" {...field} className="pl-10" />
                            </div>
                        </FormControl>
                         <FormDescription>Your primary city and state of practice.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FormField
                        control={form.control}
                        name="specialization"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Primary Specialization</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select your area of expertise" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {specializations.map(spec => <SelectItem key={spec} value={spec}>{spec}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="experience"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Years of Experience</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input type="number" placeholder="e.g., 10" {...field} className="pl-10"/>
                                </div>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                 </div>
                 <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Biography</FormLabel>
                        <FormControl>
                            <Textarea
                            placeholder="Tell potential clients about yourself, your approach, and your accomplishments."
                            className="resize-y"
                            {...field}
                            />
                        </FormControl>
                        <FormDescription>A brief bio of up to 500 characters.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                  control={form.control}
                  name="isExperienced"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Mark as Experienced
                        </FormLabel>
                        <FormDescription>
                          Select if you are an experienced advocate. This will mark your profile as 'Verified'.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          aria-readonly
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                 <h3 className="font-headline text-xl font-semibold border-b pb-2">Contact Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input type="email" placeholder="you@yourfirm.com" {...field} className="pl-10" />
                                </div>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input placeholder="(123) 456-7890" {...field} className="pl-10" />
                                </div>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                  </div>
                 <FormField
                    control={form.control}
                    name="website"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Website (Optional)</FormLabel>
                        <FormControl>
                             <div className="relative">
                                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="https://yourfirm.com" {...field} className="pl-10" />
                            </div>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
              </div>

              <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Saving Changes..." : "Save Changes"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
