
export type Review = {
  id: string;
  advocateId: string;
  userId: string; // Added to identify the user who wrote the review
  userName: string;
  userAvatarUrl: string;
  rating: number; // 1-5
  comment: string;
  date: string;
};

export type Advocate = {
  id: string;
  userId: string;
  name: string;
  gender: 'Male' | 'Female';
  avatarUrl: string;
  barCouncilId: string;
  specialization: string;
  location: string;
  experience: number; // in years
  bio: string;
  isVerified: boolean;
  verificationStatus: 'Pending' | 'Verified' | 'Suspended';
  rating: number; // average rating
  reviewCount: number;
  contact: {
    email: string;
    phone: string;
    website: string;
  };
};

export type AdvocateWithReviews = Advocate & {
  reviews: Review[];
};

export interface UserProfile {
  id: string;
  email: string | null;
  firstName: string;
  lastName: string;
  displayName: string | null;
  gender?: 'Male' | 'Female';
  dateJoined: string;
  favoriteAdvocates: string[];
}

export interface Appointment {
  id: string;
  userId: string;
  userName: string;
  advocateId: string;
  advocateName: string;
  advocateUserId: string;
  appointmentDate: string;
  note: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  createdAt: any; // Firestore Timestamp
}
