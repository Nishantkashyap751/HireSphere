import { createRequire } from 'module';
import CandidateProfile from '../models/CandidateProfile.js';
import { uploadBufferToCloudinary } from '../utils/cloudinaryUpload.js';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const COMMON_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB',
  'Python', 'Java', 'SQL', 'HTML', 'CSS', 'Tailwind', 'Git', 'Docker', 'AWS',
];

const calculateCompletion = (profile) => {
  let score = 0;
  if (profile.phone) score += 10;
  if (profile.location) score += 10;
  if (profile.bio) score += 10;
  if (profile.skills && profile.skills.length > 0) score += 20;
  if (profile.education && profile.education.length > 0) score += 15;
  if (profile.experience && profile.experience.length > 0) score += 15;
  if (profile.resume) score += 15;
  if (profile.profileLinks && (profile.profileLinks.linkedin || profile.profileLinks.github)) score += 5;
  return score;
};

export const getMyProfile = async (req, res) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user._id }).populate('userId', 'name email');
    if (!profile) {
      profile = await CandidateProfile.create({ userId: req.user._id });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMyProfile = async (req, res) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    const fields = ['phone', 'location', 'bio', 'education', 'experience', 'skills', 'certifications', 'projects', 'profileLinks'];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    }

    profile.completionPercentage = calculateCompletion(profile);
    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF resume' });
    }

    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'hiresphere/resumes',
      resourceType: 'raw',
      format: 'pdf',
    });

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    profile.resume = result.secure_url;
    profile.completionPercentage = calculateCompletion(profile);
    await profile.save();

    res.json({ resume: profile.resume, completionPercentage: profile.completionPercentage });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image file' });
    }

    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'hiresphere/profile-pictures',
    });

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    profile.profilePicture = result.secure_url;
    await profile.save();

    res.json({ profilePicture: profile.profilePicture });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCandidateById = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOne({ userId: req.params.userId }).populate('userId', 'name email');
    if (!profile) {
      return res.status(404).json({ message: 'Candidate profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const parseResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF file to parse' });
    }

    const data = await pdfParse(req.file.buffer);
    const text = data.text || '';

    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = text.match(/(\+?\d[\d\s-]{8,14}\d)/);
    const foundSkills = COMMON_SKILLS.filter((skill) =>
      text.toLowerCase().includes(skill.toLowerCase())
    );

    res.json({
      email: emailMatch ? emailMatch[0] : '',
      phone: phoneMatch ? phoneMatch[0].trim() : '',
      skills: foundSkills,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

