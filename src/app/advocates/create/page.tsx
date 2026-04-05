'use client';

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import Link from "next/link";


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
import { User, Briefcase, Phone, Mail, Globe, Landmark, ShieldCheck, Camera, Loader2 } from "lucide-react";
import { useFirestore, useUser, addDocumentNonBlocking } from "@/firebase";
import { useRouter } from "next/navigation";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Advocate } from "@/lib/types";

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

export default function CreateProfilePage() {
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  const [advocateProfile, setAdvocateProfile] = useState<Advocate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState<Crop>();
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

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
          setAdvocateProfile({ id: advocateDoc.id, ...advocateDoc.data() } as Advocate);
        }
        setIsLoading(false);
      };
      fetchAdvocateProfile();
    } else if (!isUserLoading) {
      setIsLoading(false);
    }
  }, [user, firestore, isUserLoading]);

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    imgRef.current = e.currentTarget;
    const { width, height } = e.currentTarget;
    const centeredCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1, // aspect ratio 1:1
        width,
        height
      ),
      width,
      height
    );
    setCrop(centeredCrop);
  }

  const handleCrop = async () => {
    if (!imgRef.current || !crop || !crop.width || !crop.height) {
        toast({ title: "Crop Error", description: "Could not apply crop.", variant: "destructive" });
        return;
    }

    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const cropWidth = crop.width;
    const cropHeight = crop.height;

    canvas.width = cropWidth;
    canvas.height = cropHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        toast({ title: "Crop Error", description: "Canvas not supported.", variant: "destructive" });
        return;
    }

    const pixelRatio = window.devicePixelRatio;
    canvas.width = cropWidth * pixelRatio;
    canvas.height = cropHeight * pixelRatio;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        cropWidth,
        cropHeight
    );

    const base64Image = canvas.toDataURL('image/jpeg');
    setAvatarPreview(base64Image);
    form.setValue('avatar', base64Image);
    setIsCropModalOpen(false);
  };


  function onSubmit(data: ProfileFormValues) {
    if (!firestore || !user) {
        toast({
            title: "Error",
            description: "You must be logged in to create a profile.",
            variant: "destructive",
        });
        return;
    }

    const advocatesCollection = collection(firestore, 'advocates');
    const newAdvocateData = {
        name: data.fullName,
        gender: data.gender,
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
        userId: user.uid, // Link the profile to the user
        isVerified: data.isExperienced, 
        verificationStatus: data.isExperienced ? 'Verified' : 'Pending',
        rating: 0,
        reviewCount: 0,
        avatarUrl: avatarPreview || `https://picsum.photos/seed/${user.uid}/200/200`,
        createdAt: new Date().toISOString(),
    };

    addDocumentNonBlocking(advocatesCollection, newAdvocateData);

    toast({
      title: "Profile Created!",
      description: "Your advocate profile is now live.",
    });

    form.reset();
    router.push('/profile');
  }

  if (isUserLoading || isLoading) {
    return (
        <div className="container mx-auto px-4 py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            <p className="mt-4">Checking your profile status...</p>
        </div>
    );
  }

  if (!user) {
    return (
        <div className="container mx-auto max-w-md px-4 py-12">
             <Alert>
                <AlertTitle>Authentication Required</AlertTitle>
                <AlertDescription>
                You must be logged in to create an advocate profile.
                </AlertDescription>
            </Alert>
        </div>
    )
  }

  if (advocateProfile) {
    return (
        <div className="container mx-auto max-w-md px-4 py-12">
             <Alert>
                <AlertTitle>Profile Already Exists</AlertTitle>
                <AlertDescription>
                You have already created an advocate profile. You can edit it from your profile page.
                </AlertDescription>
                <div className="mt-4 flex justify-start gap-4">
                    <Button asChild>
                        <Link href="/profile">Go to Profile</Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={`/advocates/${advocateProfile.id}`}>View Public Profile</Link>
                    </Button>
                </div>
            </Alert>
        </div>
    );
  }

  return (
    <>
      <div className="container mx-auto max-w-4xl px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Create Your Advocate Profile</CardTitle>
            <CardDescription>
              Fill out the form below to get listed on Advocate Connect.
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
                                      if (e.target.files && e.target.files.length > 0) {
                                          setCrop(undefined); // Reset crop state
                                          const reader = new FileReader();
                                          reader.addEventListener('load', () =>
                                            setImgSrc(reader.result?.toString() || '')
                                          );
                                          reader.readAsDataURL(e.target.files[0]);
                                          setIsCropModalOpen(true);
                                      }
                                  }}
                                  />
                              </div>
                          </FormControl>
                          <FormDescription>
                            Click the image to upload and crop your profile picture.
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
                                  <Input placeholder="e.g., Allu Arjun" {...field} className="pl-10" />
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
                                  <Input placeholder="e.g., Nashik" {...field} className="pl-10" />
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
                  {form.formState.isSubmitting ? "Submitting..." : "Create Profile"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
      <Dialog open={isCropModalOpen} onOpenChange={setIsCropModalOpen}>
        <DialogContent className="max-w-xs sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Crop your profile picture</DialogTitle>
            </DialogHeader>
            <div className="flex justify-center">
              {imgSrc && (
                  <ReactCrop
                      crop={crop}
                      onChange={c => setCrop(c)}
                      circularCrop
                      aspect={1}
                  >
                      <Image
                          ref={imgRef}
                          alt="Crop me"
                          src={imgSrc}
                          onLoad={onImageLoad}
                          width={400}
                          height={400}
                          style={{ maxHeight: '70vh', objectFit: 'contain' }}
                      />
                  </ReactCrop>
              )}
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsCropModalOpen(false)}>Cancel</Button>
                <Button onClick={handleCrop}>Crop Image</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

    