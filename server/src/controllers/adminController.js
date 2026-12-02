import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import ActivityLog from '../models/ActivityLog.js';
import { notifyUser } from '../utils/notify.js';

export const getPlatformStats = async (req, res) => {
  try {
    const [totalUsers, totalCompanies, totalJobs, totalApplications] = await Promise.all([
      User.countDocuments(),
      Company.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(),
    ]);

    res.json({ totalUsers, totalCompanies, totalJobs, totalApplications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive', 'suspended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await ActivityLog.create({
      userId: req.user._id,
      action: `Set user status to ${status}`,
      entityType: 'User',
      entityId: user._id,
    });

    await notifyUser(req, user._id, `Your account status was updated to ${status}`, 'account');

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllCompanies = async (req, res) => {
  try {
    const companies = await Company.find().populate('recruiterId', 'name email').sort({ createdAt: -1 });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyCompany = async (req, res) => {
  try {
    const { verificationStatus } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(verificationStatus)) {
      return res.status(400).json({ message: 'Invalid verification status' });
    }

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { verificationStatus },
      { new: true }
    );
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    await ActivityLog.create({
      userId: req.user._id,
      action: `Company ${verificationStatus}`,
      entityType: 'Company',
      entityId: company._id,
    });

    await notifyUser(
      req,
      company.recruiterId,
      `Your company "${company.name}" has been ${verificationStatus}`,
      'company'
    );

    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate('companyId', 'name').sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const moderateJob = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['open', 'closed', 'removed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid job status' });
    }

    const job = await Job.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    await ActivityLog.create({
      userId: req.user._id,
      action: `Job marked as ${status}`,
      entityType: 'Job',
      entityId: job._id,
    });

    await notifyUser(req, job.recruiterId, `Your job "${job.title}" was marked as ${status} by admin`, 'job');

    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .limit(25);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
