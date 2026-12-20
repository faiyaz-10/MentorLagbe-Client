export type Role = "student" | "tutor" | "admin";
export type Plan = "free" | "pro";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  plan: Plan;
  image?: string;
  phone?: string;
  bio?: string;
  savedTuitionIds?: string[];
  bookmarks?: string[];
  createdAt?: string;
}

export interface PublicTutor {
  id: string;
  name: string;
  role: Role;
  plan: Plan;
  image?: string;
  bio?: string;
}

export interface Review {
  id: string;
  studentName: string;
  studentImage?: string;
  rating: number;
  feedback?: string;
  comment: string;
  createdAt: string | null;
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
}

export interface Tuition {
  id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: "Online" | "Offline";
  location: string;
  monthlyFee: number;
  daysPerWeek: number;
  bannerImage: string;
  description: string;
  tutorName: string;
  tutorEmail?: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isActive: boolean;
  createdAt: string;
  tutor?: PublicTutor | null;
  tutorPlan?: Plan;
  averageRating?: number;
  reviewCount?: number;
}

export interface Application {
  id: string;
  tuitionId: string;
  tuitionTitle: string;
  subject: string;
  monthlyFee: number;
  tutorName: string;
  tutorEmail: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentPlan?: Plan;
  priority?: boolean;
  preferredSchedule: string;
  studentNote: string;
  status: "pending" | "accepted" | "rejected";
  appliedAt: string;
}

export interface Payment {
  userEmail: string;
  userName: string;
  userRole: Role;
  planName: string;
  amount: number;
  currency: string;
  transactionId: string;
  stripeSessionId: string;
  paymentStatus: "paid";
  paidAt: string;
}
