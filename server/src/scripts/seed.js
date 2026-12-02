import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import CandidateProfile from '../models/CandidateProfile.js';
import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import InterviewFeedback from '../models/InterviewFeedback.js';
import SavedJob from '../models/SavedJob.js';
import Notification from '../models/Notification.js';
import Report from '../models/Report.js';
import ActivityLog from '../models/ActivityLog.js';
import { uploadBufferToCloudinary } from '../utils/cloudinaryUpload.js';

const upsert = (Model, filter, data) =>
  Model.findOneAndUpdate(filter, { $set: data }, { new: true, upsert: true, setDefaultsOnInsert: true });

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const pdfEscape = (value) =>
  String(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

const buildResumePdf = ({ name, email, skills }) => {
  const lines = [
    name,
    email,
    `Skills: ${skills.join(', ')}`,
    'Summary: Product-minded developer with experience shipping web applications.',
    'Experience: Built and maintained React, Node.js, and MongoDB products.',
    'Education: Computer Science graduate with coursework in software engineering.',
  ];

  const textOps = lines
    .map((line, index) => `${index === 0 ? '72 740 Td' : '0 -18 Td'} (${pdfEscape(line)}) Tj`)
    .join('\n');
  const stream = `BT /F1 12 Tf\n${textOps}\nET`;

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
};

const writeResume = async (user, skills) => {
  const pdf = buildResumePdf({ name: user.name, email: user.email, skills });
  const result = await uploadBufferToCloudinary(pdf, {
    folder: 'hiresphere/resumes',
    resourceType: 'raw',
    format: 'pdf',
  });
  return result.secure_url;
};

const seed = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required to run the seed script');
  }
  if (!process.env.SEED_PASSWORD || process.env.SEED_PASSWORD.length < 8) {
    throw new Error('SEED_PASSWORD is required and must be at least 8 characters');
  }

  await connectDB();
  const passwordHash = await bcrypt.hash(process.env.SEED_PASSWORD, 10);

  const admin = await upsert(User, { email: 'admin@hiresphere.test' }, {
    name: 'Alex Morgan',
    email: 'admin@hiresphere.test',
    passwordHash,
    role: 'admin',
    status: 'active',
  });

  const recruiterOne = await upsert(User, { email: 'recruiter@hiresphere.test' }, {
    name: 'Jordan Lee',
    email: 'recruiter@hiresphere.test',
    passwordHash,
    role: 'recruiter',
    status: 'active',
  });

  const recruiterTwo = await upsert(User, { email: 'recruiter2@hiresphere.test' }, {
    name: 'Priya Shah',
    email: 'recruiter2@hiresphere.test',
    passwordHash,
    role: 'recruiter',
    status: 'active',
  });

  const maya = await upsert(User, { email: 'candidate@hiresphere.test' }, {
    name: 'Maya Chen',
    email: 'candidate@hiresphere.test',
    passwordHash,
    role: 'candidate',
    status: 'active',
  });

  const noah = await upsert(User, { email: 'candidate2@hiresphere.test' }, {
    name: 'Noah Patel',
    email: 'candidate2@hiresphere.test',
    passwordHash,
    role: 'candidate',
    status: 'active',
  });

  const elena = await upsert(User, { email: 'candidate3@hiresphere.test' }, {
    name: 'Elena Gomez',
    email: 'candidate3@hiresphere.test',
    passwordHash,
    role: 'candidate',
    status: 'active',
  });

  const northstar = await upsert(Company, { recruiterId: recruiterOne._id, name: 'Northstar Labs' }, {
    name: 'Northstar Labs',
    description: 'Northstar Labs builds collaborative tools for distributed product teams.',
    industry: 'Software',
    location: 'San Francisco, CA',
    website: 'https://northstarlabs.test',
    recruiterId: recruiterOne._id,
    verificationStatus: 'approved',
  });

  const brightline = await upsert(Company, { recruiterId: recruiterTwo._id, name: 'Brightline Health' }, {
    name: 'Brightline Health',
    description: 'Brightline Health creates accessible care-coordination software for clinics and patients.',
    industry: 'Healthcare Technology',
    location: 'New York, NY',
    website: 'https://brightlinehealth.test',
    recruiterId: recruiterTwo._id,
    verificationStatus: 'pending',
  });

  const jobSeeds = [
    {
      title: 'Frontend Engineer',
      companyId: northstar._id,
      recruiterId: recruiterOne._id,
      description: 'Own customer-facing features across our React application, improve accessibility, and partner with design to ship polished interfaces.',
      responsibilities: 'Build reusable components\nImprove performance and test coverage\nCollaborate with product and backend engineers',
      jobType: 'Full-time',
      experience: '3-5 years',
      salaryRange: { min: 95000, max: 125000 },
      requiredSkills: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Responsive Design'],
      location: 'Remote - US',
      deadline: daysFromNow(30),
      vacancyCount: 2,
      status: 'open',
    },
    {
      title: 'Backend Engineer',
      companyId: northstar._id,
      recruiterId: recruiterOne._id,
      description: 'Design reliable APIs and background workflows that power scheduling, reporting, and team analytics.',
      responsibilities: 'Build and maintain REST APIs\nImprove database performance\nWrite tests for critical workflows',
      jobType: 'Full-time',
      experience: '2-4 years',
      salaryRange: { min: 110000, max: 140000 },
      requiredSkills: ['Node.js', 'Express', 'MongoDB', 'REST APIs', 'Docker'],
      location: 'San Francisco, CA',
      deadline: daysFromNow(45),
      vacancyCount: 1,
      status: 'open',
    },
    {
      title: 'Product Designer',
      companyId: brightline._id,
      recruiterId: recruiterTwo._id,
      description: 'Lead end-to-end design for patient intake and clinic workflows, from research through high-fidelity prototypes.',
      responsibilities: 'Run lightweight user research\nCreate flows and interaction specs\nPartner with engineering through launch',
      jobType: 'Contract',
      experience: '2-3 years',
      salaryRange: { min: 85000, max: 105000 },
      requiredSkills: ['Figma', 'UX Research', 'Design Systems', 'Prototyping'],
      location: 'Remote - US',
      deadline: daysFromNow(20),
      vacancyCount: 1,
      status: 'open',
    },
    {
      title: 'Data Analyst Intern',
      companyId: brightline._id,
      recruiterId: recruiterTwo._id,
      description: 'Support the analytics team with dashboards, data quality checks, and reports used by clinic operations.',
      responsibilities: 'Build dashboards in Looker\nClean and validate datasets\nDocument reporting workflows',
      jobType: 'Internship',
      experience: '0-1 year',
      salaryRange: { min: 25000, max: 35000 },
      requiredSkills: ['SQL', 'Python', 'Excel', 'Data Visualization'],
      location: 'New York, NY',
      deadline: daysFromNow(15),
      vacancyCount: 3,
      status: 'open',
    },
    {
      title: 'QA Engineer',
      companyId: northstar._id,
      recruiterId: recruiterOne._id,
      description: 'Previous QA opening retained for hiring pipeline examples.',
      responsibilities: 'Test release candidates\nFile reproducible bug reports',
      jobType: 'Full-time',
      experience: '1-3 years',
      salaryRange: { min: 90000, max: 115000 },
      requiredSkills: ['Manual Testing', 'API Testing', 'Test Plans'],
      location: 'Remote - US',
      deadline: daysAgo(5),
      vacancyCount: 1,
      status: 'closed',
    },
  ];

  const jobs = {};
  for (const jobData of jobSeeds) {
    const job = await upsert(Job, { title: jobData.title, companyId: jobData.companyId }, jobData);
    jobs[jobData.title] = job;
  }

  const mayaSkills = ['React', 'TypeScript', 'JavaScript', 'Node.js', 'MongoDB', 'Tailwind CSS', 'Git'];
  const noahSkills = ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'REST APIs', 'Docker'];
  const elenaSkills = ['React', 'TypeScript', 'Figma', 'Design Systems', 'User Research', 'Prototyping'];

  const mayaResume = await writeResume(maya, mayaSkills);
  const noahResume = await writeResume(noah, noahSkills);
  const elenaResume = await writeResume(elena, elenaSkills);

  await upsert(CandidateProfile, { userId: maya._id }, {
    userId: maya._id,
    phone: '+1 (415) 555-0134',
    location: 'San Francisco, CA',
    bio: 'Frontend engineer focused on accessible React applications and design-system implementation.',
    education: [{ institution: 'University of Washington', degree: 'B.S.', field: 'Computer Science', startYear: '2017', endYear: '2021' }],
    experience: [
      { company: 'Northstar Labs', title: 'Frontend Developer', startDate: '2021', endDate: '2023', description: 'Built dashboard features and improved test coverage.' },
      { company: 'Brightline Health', title: 'UI Engineer', startDate: '2023', endDate: 'Present', description: 'Maintains patient-facing React workflows.' },
    ],
    skills: mayaSkills,
    certifications: [{ name: 'AWS Cloud Practitioner', issuer: 'Amazon Web Services', year: '2023' }],
    projects: [{ title: 'HireSphere', description: 'Full-stack applicant tracking system built with React, Express, and MongoDB.', link: 'https://example.com/hiresphere' }],
    resume: mayaResume,
    profileLinks: { linkedin: 'https://example.com/maya-chen', github: 'https://example.com/maya-chen' },
    completionPercentage: 100,
  });

  await upsert(CandidateProfile, { userId: noah._id }, {
    userId: noah._id,
    phone: '+1 (512) 555-0188',
    location: 'Austin, TX',
    bio: 'Backend developer interested in APIs, data pipelines, and reliable services.',
    education: [{ institution: 'Texas A&M University', degree: 'B.S.', field: 'Computer Science', startYear: '2018', endYear: '2022' }],
    experience: [{ company: 'Northstar Labs', title: 'Software Engineer', startDate: '2022', endDate: 'Present', description: 'Works on Express APIs and MongoDB services.' }],
    skills: noahSkills,
    resume: noahResume,
    completionPercentage: 95,
  });

  await upsert(CandidateProfile, { userId: elena._id }, {
    userId: elena._id,
    phone: '+1 (212) 555-0162',
    location: 'New York, NY',
    bio: 'Product designer with experience in healthcare workflows and design systems.',
    education: [{ institution: 'Parsons School of Design', degree: 'BFA', field: 'Communication Design', startYear: '2016', endYear: '2020' }],
    experience: [{ company: 'Brightline Health', title: 'Product Designer', startDate: '2021', endDate: 'Present', description: 'Designs clinic intake and care-coordination experiences.' }],
    skills: elenaSkills,
    certifications: [{ name: 'NN/g UX Certification', issuer: 'Nielsen Norman Group', year: '2022' }],
    projects: [{ title: 'CarePath', description: 'Patient intake prototype for community clinics.', link: 'https://example.com/carepath' }],
    resume: elenaResume,
    profileLinks: { linkedin: 'https://example.com/elena-gomez', portfolio: 'https://example.com/elena-gomez' },
    completionPercentage: 100,
  });

  const applications = [
    {
      jobId: jobs['Frontend Engineer']._id,
      candidateId: maya._id,
      resume: mayaResume,
      coverLetter: 'I am interested in the Frontend Engineer role because I enjoy building accessible React products and working closely with design.',
      status: 'Interview Scheduled',
      recruiterNotes: 'Strong component background; schedule round one.',
      appliedAt: daysAgo(6),
      lastUpdated: daysAgo(1),
      statusHistory: [
        { status: 'Applied', changedAt: daysAgo(6) },
        { status: 'Under Review', changedAt: daysAgo(5) },
        { status: 'Shortlisted', changedAt: daysAgo(3) },
        { status: 'Interview Scheduled', changedAt: daysAgo(1) },
      ],
    },
    {
      jobId: jobs['Frontend Engineer']._id,
      candidateId: noah._id,
      resume: noahResume,
      coverLetter: 'I am applying because my backend experience complements my interest in frontend performance work.',
      status: 'Under Review',
      appliedAt: daysAgo(4),
      lastUpdated: daysAgo(2),
      statusHistory: [
        { status: 'Applied', changedAt: daysAgo(4) },
        { status: 'Under Review', changedAt: daysAgo(2) },
      ],
    },
    {
      jobId: jobs['Backend Engineer']._id,
      candidateId: elena._id,
      resume: elenaResume,
      coverLetter: 'I am interested in the Backend Engineer role and can discuss my Node.js and API experience during interviews.',
      status: 'Selected',
      recruiterNotes: 'Completed technical round with strong API design answers.',
      appliedAt: daysAgo(12),
      lastUpdated: daysAgo(2),
      statusHistory: [
        { status: 'Applied', changedAt: daysAgo(12) },
        { status: 'Under Review', changedAt: daysAgo(10) },
        { status: 'Shortlisted', changedAt: daysAgo(8) },
        { status: 'Interview Scheduled', changedAt: daysAgo(7) },
        { status: 'Selected', changedAt: daysAgo(2) },
      ],
    },
    {
      jobId: jobs['Product Designer']._id,
      candidateId: maya._id,
      resume: mayaResume,
      coverLetter: 'I would bring a builder mindset to the Product Designer role and enjoy translating research into shipped UI.',
      status: 'Applied',
      appliedAt: daysAgo(2),
      lastUpdated: daysAgo(2),
      statusHistory: [{ status: 'Applied', changedAt: daysAgo(2) }],
    },
    {
      jobId: jobs['Data Analyst Intern']._id,
      candidateId: noah._id,
      resume: noahResume,
      coverLetter: 'I am looking for an internship where I can apply SQL and Python to real reporting problems.',
      status: 'Rejected',
      recruiterNotes: 'Moving forward with candidates who have prior analytics internships.',
      appliedAt: daysAgo(9),
      lastUpdated: daysAgo(4),
      statusHistory: [
        { status: 'Applied', changedAt: daysAgo(9) },
        { status: 'Under Review', changedAt: daysAgo(8) },
        { status: 'Rejected', changedAt: daysAgo(4) },
      ],
    },
  ];

  const savedApplications = {};
  for (const appData of applications) {
    const app = await upsert(Application, { jobId: appData.jobId, candidateId: appData.candidateId }, appData);
    savedApplications[`${appData.jobId}_${appData.candidateId}`] = app;
  }

  const mayaFrontendApp = savedApplications[`${jobs['Frontend Engineer']._id}_${maya._id}`];
  const elenaBackendApp = savedApplications[`${jobs['Backend Engineer']._id}_${elena._id}`];

  const scheduledInterview = await upsert(Interview, { applicationId: mayaFrontendApp._id, round: 1 }, {
    applicationId: mayaFrontendApp._id,
    interviewerId: recruiterOne._id,
    round: 1,
    date: daysFromNow(5),
    time: '14:00',
    interviewType: 'Online',
    meetingLink: 'https://example.com/hiresphere-interview',
    status: 'Scheduled',
    notes: 'Round one focus: React architecture and accessibility.',
  });

  const completedInterview = await upsert(Interview, { applicationId: elenaBackendApp._id, round: 1 }, {
    applicationId: elenaBackendApp._id,
    interviewerId: recruiterOne._id,
    round: 1,
    date: daysAgo(4),
    time: '11:30',
    interviewType: 'Online',
    meetingLink: 'https://example.com/hiresphere-interview',
    status: 'Completed',
    notes: 'Technical screen completed.',
  });

  await upsert(InterviewFeedback, { interviewId: completedInterview._id, interviewerId: recruiterOne._id }, {
    interviewId: completedInterview._id,
    interviewerId: recruiterOne._id,
    ratings: {
      technicalKnowledge: 26,
      problemSolving: 22,
      communication: 18,
      practicalSkills: 13,
      confidenceApproach: 9,
    },
    totalScore: 88,
    comments: 'Strong API design answers and clear communication during the technical screen.',
    recommendation: 'Hire',
  });

  const savedJobPairs = [
    [maya, jobs['Backend Engineer']],
    [maya, jobs['Product Designer']],
    [noah, jobs['Frontend Engineer']],
    [elena, jobs['Product Designer']],
  ];
  for (const [user, job] of savedJobPairs) {
    await upsert(SavedJob, { userId: user._id, jobId: job._id }, { userId: user._id, jobId: job._id });
  }

  const notifications = [
    { userId: recruiterOne._id, message: 'New application received for Frontend Engineer', type: 'application', isRead: false },
    { userId: recruiterTwo._id, message: 'New application received for Product Designer', type: 'application', isRead: false },
    { userId: maya._id, message: 'Your application for Frontend Engineer is now "Interview Scheduled"', type: 'status', isRead: false },
    { userId: maya._id, message: 'Your application for Backend Engineer was received', type: 'application', isRead: true },
    { userId: elena._id, message: 'Your application for Backend Engineer is now "Selected"', type: 'status', isRead: false },
    { userId: noah._id, message: 'Your application for Data Analyst Intern is now "Rejected"', type: 'status', isRead: true },
    { userId: admin._id, message: 'Brightline Health is waiting for company verification', type: 'system', isRead: false },
  ];
  for (const notification of notifications) {
    await upsert(Notification, { userId: notification.userId, message: notification.message }, notification);
  }

  const jobReport = await upsert(Report, {
    reporterId: noah._id,
    targetType: 'job',
    targetId: jobs['QA Engineer']._id,
    reason: 'Job listing appears outdated and should be reviewed.',
  }, {
    reporterId: noah._id,
    targetType: 'job',
    targetId: jobs['QA Engineer']._id,
    reason: 'Job listing appears outdated and should be reviewed.',
    status: 'open',
  });

  const userReport = await upsert(Report, {
    reporterId: maya._id,
    targetType: 'user',
    targetId: elena._id,
    reason: 'Profile contains unverified employment claims.',
  }, {
    reporterId: maya._id,
    targetType: 'user',
    targetId: elena._id,
    reason: 'Profile contains unverified employment claims.',
    status: 'resolved',
  });

  const activityLogs = [
    { userId: admin._id, action: 'Company approved', entityType: 'Company', entityId: northstar._id },
    { userId: admin._id, action: 'Job marked as closed', entityType: 'Job', entityId: jobs['QA Engineer']._id },
    { userId: admin._id, action: 'Report resolved', entityType: 'Report', entityId: userReport._id },
  ];
  for (const log of activityLogs) {
    await upsert(ActivityLog, log, log);
  }

  for (const job of Object.values(jobs)) {
    const applicantCount = await Application.countDocuments({ jobId: job._id });
    await Job.updateOne({ _id: job._id }, { applicantCount });
  }

  console.log('Seed data created or updated.');
  console.log('Admin: admin@hiresphere.test');
  console.log('Recruiter: recruiter@hiresphere.test');
  console.log('Second recruiter: recruiter2@hiresphere.test');
  console.log('Candidates: candidate@hiresphere.test, candidate2@hiresphere.test, candidate3@hiresphere.test');
  console.log(`Scheduled interview id: ${scheduledInterview._id}`);
}

try {
  await seed();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
