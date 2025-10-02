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

const reviews: Review[] = [
  {
    id: 'review-1',
    advocateId: 'adv-1',
    userName: 'John Doe',
    userAvatarUrl: 'https://picsum.photos/seed/user1/40/40',
    rating: 5,
    comment: "Jessica was incredibly professional and knowledgeable. She guided me through a complex corporate merger with ease. Highly recommend!",
    date: "2023-10-26"
  },
  {
    id: 'review-2',
    advocateId: 'adv-1',
    userName: 'Jane Smith',
    userAvatarUrl: 'https://picsum.photos/seed/user2/40/40',
    rating: 4,
    comment: "A very competent lawyer. The process took a bit longer than expected, but the outcome was favorable.",
    date: "2023-09-15"
  },
  {
    id: 'review-3',
    advocateId: 'adv-2',
    userName: 'Peter Jones',
    userAvatarUrl: 'https://picsum.photos/seed/user3/40/40',
    rating: 5,
    comment: "Marcus is a lifesaver. He handled my criminal case with utmost discretion and achieved the best possible result. I am forever grateful.",
    date: "2024-01-20"
  },
  {
    id: 'review-4',
    advocateId: 'adv-3',
    userName: 'Emily White',
    userAvatarUrl: 'https://picsum.photos/seed/user4/40/40',
    rating: 5,
    comment: "Samantha was compassionate and firm during my divorce proceedings. She fought for a fair settlement and always had my best interests at heart.",
    date: "2023-11-05"
  },
  {
    id: 'review-5',
    advocateId: 'adv-4',
    userName: 'Michael Brown',
    userAvatarUrl: 'https://picsum.photos/seed/user5/40/40',
    rating: 4,
    comment: "David helped us navigate the complexities of buying our first home. He was thorough and patient with all our questions.",
    date: "2024-02-10"
  },
  {
    id: 'review-6',
    advocateId: 'adv-5',
    userName: 'Sarah Green',
    userAvatarUrl: 'https://picsum.photos/seed/user6/40/40',
    rating: 5,
    comment: "If you need a patent filed, Alex is your person. The attention to detail and understanding of IP law is second to none.",
    date: "2023-12-01"
  },
   {
    id: 'review-7',
    advocateId: 'adv-2',
    userName: 'Carlos Rivera',
    userAvatarUrl: 'https://picsum.photos/seed/user7/40/40',
    rating: 5,
    comment: "Mr. Thorne is a master in the courtroom. His presence is commanding and his arguments are sharp. Worth every penny.",
    date: "2023-08-22"
  },
];

const advocatesData: Omit<AdvocateWithReviews, 'rating' | 'reviewCount'>[] = [
  {
    id: 'adv-1',
    name: 'Jessica Miller',
    avatarUrl: 'https://picsum.photos/seed/advocate1/200/200',
    specialization: 'Corporate Law',
    location: 'New York, NY',
    experience: 15,
    bio: "A seasoned corporate lawyer with over 15 years of experience in mergers, acquisitions, and corporate governance. Jessica is known for her sharp legal mind and dedication to her clients' success.",
    isVerified: true,
    contact: {
      email: 'jessica.miller@lawfirm.com',
      phone: '123-456-7890',
      website: 'www.jmillerlaw.com'
    },
    reviews: []
  },
  {
    id: 'adv-2',
    name: 'Marcus Thorne',
    avatarUrl: 'https://picsum.photos/seed/advocate2/200/200',
    specialization: 'Criminal Law',
    location: 'Los Angeles, CA',
    experience: 20,
    bio: "Marcus Thorne is a highly respected criminal defense attorney with two decades of courtroom experience. He is a fierce advocate for his clients, handling cases from misdemeanors to serious felonies.",
    isVerified: true,
    contact: {
      email: 'm.thorne@defenselaw.com',
      phone: '234-567-8901',
      website: 'www.thornedefense.com'
    },
    reviews: []
  },
  {
    id: 'adv-3',
    name: 'Samantha Chen',
    avatarUrl: 'https://picsum.photos/seed/advocate3/200/200',
    specialization: 'Family Law',
    location: 'Chicago, IL',
    experience: 12,
    bio: "Samantha Chen specializes in family law, including divorce, child custody, and adoption. She is praised for her empathetic approach and her commitment to finding amicable solutions for families.",
    isVerified: false,
    contact: {
      email: 'samantha.chen@familyfirst.com',
      phone: '345-678-9012',
      website: 'www.chenfamilylaw.com'
    },
    reviews: []
  },
  {
    id: 'adv-4',
    name: 'David Rodriguez',
    avatarUrl: 'https://picsum.photos/seed/advocate4/200/200',
    specialization: 'Real Estate Law',
    location: 'Miami, FL',
    experience: 8,
    bio: "David Rodriguez handles all aspects of real estate law, from residential closings to commercial leases. He is known for his meticulous work and ensuring smooth transactions for his clients.",
    isVerified: true,
    contact: {
      email: 'david.r@realestatelawfl.com',
      phone: '456-789-0123',
      website: 'www.rodriguez.realty'
    },
    reviews: []
  },
  {
    id: 'adv-5',
    name: 'Alex Patel',
    avatarUrl: 'https://picsum.photos/seed/advocate5/200/200',
    specialization: 'Intellectual Property',
    location: 'San Francisco, CA',
    experience: 10,
    bio: "Alex Patel is an intellectual property expert, helping innovators and businesses protect their creations. His expertise covers patents, trademarks, and copyrights in the tech industry.",
    isVerified: true,
    contact: {
      email: 'alex.patel@ip-pros.com',
      phone: '567-890-1234',
      website: 'www.patel-ip.com'
    },
    reviews: []
  },
  {
    id: 'adv-6',
    name: 'Maria Garcia',
    avatarUrl: 'https://picsum.photos/seed/advocate6/200/200',
    specialization: 'Immigration Law',
    location: 'Houston, TX',
    experience: 14,
    bio: "Maria Garcia is a passionate immigration lawyer dedicated to helping individuals and families navigate the complex U.S. immigration system. She has a high success rate with visa and green card applications.",
    isVerified: false,
    contact: {
      email: 'maria.garcia@immigrationsupport.com',
      phone: '678-901-2345',
      website: 'www.garciaimmigration.com'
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

export const getReviewsByAdvocateId = (id: string): Review[] => {
  return reviews.filter(r => r.advocateId === id);
}

export const getAllReviewsAsString = (): string => {
  return reviews.map(r => `Review for Advocate ${r.advocateId}: ${r.rating} stars - "${r.comment}" by ${r.userName}.`).join('\n');
}
