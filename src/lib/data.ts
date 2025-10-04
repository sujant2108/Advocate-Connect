
import type { AdvocateWithReviews, Review, Advocate } from './types';

export const specializations: string[] = [
  "Corporate Law",
  "Criminal Law",
  "Family Law",
  "Real Estate Law",
  "Intellectual Property",
  "Immigration Law",
  "Tax Law",
  "Personal Injury",
  "Environmental Law",
];

const reviews: Review[] = [];

const advocatesData: Omit<AdvocateWithReviews, 'rating' | 'reviewCount'>[] = [
  {
    id: 'adv-1',
    name: 'Jessica Miller',
    avatarUrl: 'https://picsum.photos/seed/advocate1/200/200',
    specialization: 'Corporate Law',
    location: 'Delhi',
    experience: 15,
    bio: "A seasoned corporate lawyer with over 15 years of experience in mergers, acquisitions, and corporate governance. Jessica is known for her sharp legal mind and dedication to her clients' success.",
    isVerified: true,
    contact: {
      email: 'jessica.miller@lawfirm.com',
      phone: '+91 98765 11111',
      website: 'www.jmillerlaw.com'
    },
    reviews: []
  },
  {
    id: 'adv-2',
    name: 'Marcus Thorne',
    avatarUrl: 'https://picsum.photos/seed/advocate2/200/200',
    specialization: 'Criminal Law',
    location: 'Mumbai',
    experience: 20,
    bio: "Marcus Thorne is a highly respected criminal defense attorney with two decades of courtroom experience. He is a fierce advocate for his clients, handling cases from misdemeanors to serious felonies.",
    isVerified: true,
    contact: {
      email: 'm.thorne@defenselaw.com',
      phone: '+91 98765 22222',
      website: 'www.thornedefense.com'
    },
    reviews: []
  },
  {
    id: 'adv-3',
    name: 'Priya Deshpande',
    avatarUrl: 'https://picsum.photos/seed/advocate3/200/200',
    specialization: 'Family Law',
    location: 'Mumbai',
    experience: 12,
    bio: "Priya Deshpande specializes in family law, including divorce, child custody, and adoption. She is praised for her empathetic approach and her commitment to finding amicable solutions for families in India.",
    isVerified: false,
    contact: {
      email: 'priya.d@familyfirst.in',
      phone: '+91 98765 43210',
      website: 'www.deshpandelaw.in'
    },
    reviews: []
  },
  {
    id: 'adv-4',
    name: 'David Rodriguez',
    avatarUrl: 'https://picsum.photos/seed/advocate4/200/200',
    specialization: 'Real Estate Law',
    location: 'Pune',
    experience: 8,
    bio: "David Rodriguez handles all aspects of real estate law, from residential closings to commercial leases. He is known for his meticulous work and ensuring smooth transactions for his clients.",
    isVerified: true,
    contact: {
      email: 'david.r@realestatelawfl.com',
      phone: '+91 98765 33333',
      website: 'www.rodriguez.realty'
    },
    reviews: []
  },
  {
    id: 'adv-5',
    name: 'Alex Patel',
    avatarUrl: 'https://picsum.photos/seed/advocate5/200/200',
    specialization: 'Intellectual Property',
    location: 'Delhi',
    experience: 10,
    bio: "Alex Patel is an intellectual property expert, helping innovators and businesses protect their creations. His expertise covers patents, trademarks, and copyrights in the tech industry.",
    isVerified: true,
    contact: {
      email: 'alex.patel@ip-pros.com',
      phone: '+91 98765 44444',
      website: 'www.patel-ip.com'
    },
    reviews: []
  },
  {
    id: 'adv-6',
    name: 'Anjali Kulkarni',
    avatarUrl: 'https://picsum.photos/seed/advocate6/200/200',
    specialization: 'Immigration Law',
    location: 'Pune',
    experience: 14,
    bio: "Anjali Kulkarni is a passionate immigration lawyer dedicated to helping individuals and families navigate the complex Indian immigration system, with a focus on corporate and student visas.",
    isVerified: false,
    contact: {
      email: 'anjali.k@immigrationsupport.in',
      phone: '+91 91234 56789',
      website: 'www.kulkarniimmigration.in'
    },
    reviews: []
  },
  {
    id: 'adv-7',
    name: 'Rohan Mehta',
    avatarUrl: 'https://picsum.photos/seed/advocate7/200/200',
    specialization: 'Tax Law',
    location: 'Nashik',
    experience: 9,
    bio: "Rohan Mehta is a sharp tax lawyer based in Nashik, specializing in corporate tax advisory and GST compliance. He helps businesses optimize their tax strategies and navigate complex regulatory landscapes.",
    isVerified: true,
    contact: {
      email: 'rohan.mehta@taxconsult.in',
      phone: '+91 99887 76655',
      website: 'www.mehtatax.in'
    },
    reviews: []
  },
  {
    id: 'adv-8',
    name: 'Navnath Jadhav',
    avatarUrl: 'https://storage.googleapis.com/res-a-cloud-run-app-in-min-c003a25/user/62b88135-263a-484b-a78b-59c086d148e6/VwbzLz6m/v4S-gq89l.png',
    specialization: 'Family Law',
    location: 'Nashik',
    experience: 5,
    bio: "Navnath Jadhav is a dedicated family lawyer practicing at the Nashik District Court. With a B.Com LLB background, he brings a sharp, detail-oriented approach to cases of divorce, child custody, and domestic disputes, always striving for outcomes that protect his clients' best interests.",
    isVerified: false,
    contact: {
      email: 'navnath.jadhav@advocate.com',
      phone: '+91 98765 88888',
      website: 'www.navnathjadhav.law'
    },
    reviews: []
  },
];

// Populate reviews and calculate ratings
const advocatesWithReviews: AdvocateWithReviews[] = advocatesData.map(adv => {
  const advocateReviews = reviews.filter(r => r.advocateId === adv.id);
  const totalRating = advocateReviews.reduce((acc, review) => acc + review.rating, 0);
  const averageRating = advocateReviews.length > 0 ? totalRating / advocateReviews.length : 0;
  
  return {
    ...adv,
    reviews: advocateReviews,
    rating: parseFloat(averageRating.toFixed(1)),
    reviewCount: advocateReviews.length
  };
});

export const advocates: Advocate[] = advocatesWithReviews.map(({ reviews, ...advocate }) => advocate);
export const getAdvocateById = (id: string): AdvocateWithReviews | undefined => {
  return advocatesWithReviews.find(adv => adv.id === id);
};

export const getAdvocatesByIds = (ids: string[]): Advocate[] => {
  return advocates.filter(adv => ids.includes(adv.id));
};

export const getReviewsByAdvocateId = (id: string): Review[] => {
  return reviews.filter(r => r.advocateId === id);
}

export const getAllReviewsAsString = (): string => {
  return reviews.map(r => `Review for Advocate ${r.advocateId}: ${r.rating} stars - "${r.comment}" by ${r.userName}.`).join('\n');
}
