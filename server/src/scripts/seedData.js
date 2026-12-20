import { Application } from '../models/Application.js';

const daysFromNow = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date;
};

export const SEED_APPLICATIONS = [
  {
    company: 'Stripe',
    role: 'Full-Stack Software Engineer',
    location: 'Bengaluru, IN',
    workMode: 'Hybrid',
    status: 'Interview',
    priority: 'High',
    source: 'Referral',
    salaryMin: 28,
    salaryMax: 38,
    jobUrl: 'https://stripe.com/jobs',
    appliedDate: daysFromNow(-12),
    followUpDate: daysFromNow(2),
    notes: 'Completed technical screen; preparing for system design round.',
    timeline: [
      {
        type: 'Interview',
        summary: 'Passed 60-min live coding & API design screen.',
        eventDate: daysFromNow(-3),
      },
      {
        type: 'StatusChange',
        summary: "Stage changed from 'Applied' to 'Interview'.",
        eventDate: daysFromNow(-4),
      },
    ],
  },
  {
    company: 'Linear',
    role: 'Product Engineer (React / Node)',
    location: 'Remote',
    workMode: 'Remote',
    status: 'Screening',
    priority: 'High',
    source: 'Company Site',
    salaryMin: 110,
    salaryMax: 145,
    jobUrl: 'https://linear.app/careers',
    appliedDate: daysFromNow(-8),
    followUpDate: daysFromNow(-1),
    notes: 'Recruiter asked for async portfolio walkthrough.',
    timeline: [
      {
        type: 'FollowUp',
        summary: 'Sent GitHub showcase and architecture notes.',
        eventDate: daysFromNow(-2),
      },
    ],
  },
  {
    company: 'Razorpay',
    role: 'Backend Developer (Node.js)',
    location: 'Bengaluru, IN',
    workMode: 'Onsite',
    status: 'Applied',
    priority: 'Medium',
    source: 'LinkedIn',
    salaryMin: 20,
    salaryMax: 28,
    jobUrl: 'https://razorpay.com/jobs',
    appliedDate: daysFromNow(-5),
    followUpDate: daysFromNow(4),
    notes: 'Focus on idempotency & distributed payments.',
    timeline: [
      {
        type: 'StatusChange',
        summary: "Application created in 'Applied' stage.",
        eventDate: daysFromNow(-5),
      },
    ],
  },
  {
    company: 'Vercel',
    role: 'Solutions Engineer',
    location: 'Remote',
    workMode: 'Remote',
    status: 'Offer',
    priority: 'High',
    source: 'Wellfound',
    salaryMin: 120,
    salaryMax: 140,
    jobUrl: 'https://vercel.com/careers',
    appliedDate: daysFromNow(-25),
    notes: 'Offer received; reviewing equity and onboarding timeline.',
    timeline: [
      {
        type: 'StatusChange',
        summary: "Stage changed from 'Interview' to 'Offer'.",
        eventDate: daysFromNow(-1),
      },
    ],
  },
  {
    company: 'Atlassian',
    role: 'Frontend Engineer',
    location: 'Hyderabad, IN',
    workMode: 'Hybrid',
    status: 'Saved',
    priority: 'Low',
    source: 'Company Site',
    salaryMin: 22,
    salaryMax: 30,
    jobUrl: 'https://www.atlassian.com/company/careers',
    followUpDate: daysFromNow(3),
    notes: 'Need to tailor resume for design-systems work before applying.',
    timeline: [
      {
        type: 'StatusChange',
        summary: "Application created in 'Saved' stage.",
        eventDate: daysFromNow(-1),
      },
    ],
  },
  {
    company: 'Postman',
    role: 'Software Engineer II',
    location: 'Bengaluru, IN',
    workMode: 'Hybrid',
    status: 'Rejected',
    priority: 'Medium',
    source: 'LinkedIn',
    appliedDate: daysFromNow(-18),
    notes: 'Great API testing discussion; revisit in 6 months.',
    timeline: [
      {
        type: 'StatusChange',
        summary: "Stage changed from 'Screening' to 'Rejected'.",
        eventDate: daysFromNow(-6),
      },
    ],
  },
];

/**
 * Seeds sample job applications when the collection is empty.
 */
export async function seedIfEmpty() {
  const count = await Application.countDocuments();
  if (count === 0) {
    await Application.insertMany(SEED_APPLICATIONS);
    return SEED_APPLICATIONS.length;
  }
  return 0;
}
