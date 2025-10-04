
import type { AdvocateWithReviews, Review, Advocate } from './types';
import { PlaceHolderImages } from './placeholder-images';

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

const getImage = (id: string) => {
    return PlaceHolderImages.find(img => img.id === id)?.imageUrl || `https://picsum.photos/seed/${id}/200/200`;
}

const advocatesData: Omit<AdvocateWithReviews, 'rating' | 'reviewCount'>[] = [
  {
    id: 'adv-3',
    name: 'Priya Deshpande',
    avatarUrl: getImage('advocate-3'),
    specialization: 'Family Law',
    location: 'Nashik',
    experience: 5,
    bio: "Priya Deshpande is a divorce lawyer specializing in family law, including divorce, child custody, and adoption. She is praised for her empathetic approach and her commitment to finding amicable solutions for families in Nashik.",
    isVerified: false,
    contact: {
      email: 'priya.d@familyfirst.in',
      phone: '+91 98765 43210',
      website: 'www.deshpandelaw.in'
    },
    reviews: []
  },
  {
    id: 'adv-8',
    name: 'Navnath Jadhav',
    avatarUrl: getImage('advocate-8'),
    specialization: 'Family Law',
    location: 'Nashik',
    experience: 2,
    bio: "With a B.Com LLB, Navnath Jadhav is a dedicated divorce lawyer at the Nashik District Court in Nashik. He brings a sharp, detail-oriented approach to divorce, child custody, and other family law disputes, always striving for outcomes that protect his clients' best interests.",
    isVerified: false,
    contact: {
      email: 'navnathjadhav123@gmail.com',
      phone: '8380928231',
      website: ''
    },
    reviews: []
  },
  {
    id: 'adv-9',
    name: 'Mayur Gosavi',
    avatarUrl: getImage('advocate-9'),
    specialization: 'Tax Law',
    location: 'KTHM College, Nashik',
    experience: 8,
    bio: "Mayur Gosavi is a seasoned tax lawyer with 8 years of experience, known for his meticulous approach and deep understanding of tax regulations. Operating from KTHM College in Nashik, he provides expert guidance on tax planning, compliance, and dispute resolution for individuals and businesses.",
    isVerified: false,
    contact: {
      email: 'mayurgosavi6565@gmail.com',
      phone: '7243232571',
      website: ''
    },
    reviews: []
  },
  {
    id: 'adv-10',
    name: 'Sahil Tidake',
    avatarUrl: getImage('advocate-10'),
    specialization: 'Criminal Law',
    location: 'Nashik',
    experience: 2,
    bio: "Sahil Tidake is a promising criminal lawyer with 2 years of dedicated practice at the Nashik Court. He is known for his passionate advocacy and commitment to defending his clients' rights, handling a range of criminal cases with vigor and a sharp legal mind.",
    isVerified: false,
    contact: {
      email: 'sahiltidake23@gmail.com',
      phone: '8208235397',
      website: ''
    },
    reviews: []
  }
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
