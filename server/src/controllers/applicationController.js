import Application from '../models/Application.js';
import Job from '../models/Job.js';
import CandidateProfile from '../models/CandidateProfile.js';
import Notification from '../models/Notification.js';
import { notifyUser } from '../utils/notify.js';
import { uploadBufferToCloudinary } from '../utils/cloudinaryUpload.js';

export const applyToJob = async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;
    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'open') {
      return res.status(400).json({ message: 'This job is no longer accepting applications' });
    }

    if (job.deadline && new Date(job.deadline) < new Date()) {
      return res.status(400).json({ message: 'Application deadline has passed' });
    }

    const existing = await Application.findOne({ jobId, candidateId: req.user._id });
    if (existing) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }

    let resumePath = null;
    if (req.file) {
      const result = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'hiresphere/resumes',
        resourceType: 'raw',
        format: 'pdf',
      });
      resumePath = result.secure_url;
    }
    if (!resumePath) {
      const profile = await CandidateProfile.findOne({ userId: req.user._id });
      resumePath = profile?.resume || null;
    }

    if (!resumePath) {
      return res.status(400).json({ message: 'Please upload a resume or save one in your profile' });
    }

    const application = await Application.create({
      jobId,
      candidateId: req.user._id,
      resume: resumePath,
      coverLetter,
      status: 'Applied',
      statusHistory: [{ status: 'Applied', changedAt: new Date() }],
    });

    job.applicantCount += 1;
    await job.save();

    await notifyUser(req, job.recruiterId, `New application received for ${job.title}`, 'application');
    await notifyUser(req, req.user._id, `Application submitted for ${job.title}`, 'application');

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidateId: req.user._id })
      .populate({ path: 'jobId', populate: { path: 'companyId', select: 'name location' } })
      .sort({ appliedAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view applications for this job' });
    }

    const query = { jobId: req.params.jobId };
    if (req.query.status) {
      query.status = req.query.status;
    }

    const applications = await Application.find(query)
      .populate('candidateId', 'name email')
      .populate('jobId', 'title companyId')
      .sort({ appliedAt: -1 });

    // Optional skill filter using candidate profiles
    if (req.query.skill) {
      const skillQuery = req.query.skill.toLowerCase();
      const candidateIds = applications.map((a) => a.candidateId?._id);
      const profiles = await CandidateProfile.find({ userId: { $in: candidateIds } });
      const matchingUserIds = new Set(
        profiles
          .filter((p) => p.skills.some((s) => s.toLowerCase().includes(skillQuery)))
          .map((p) => p.userId.toString())
      );
      return res.json(applications.filter((a) => matchingUserIds.has(a.candidateId?._id.toString())));
    }

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, recruiterNotes } = req.body;
    const application = await Application.findById(req.params.id).populate('jobId');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    if (status) {
      application.status = status;
      application.statusHistory.push({ status, changedAt: new Date() });
    }
    if (recruiterNotes !== undefined) {
      application.recruiterNotes = recruiterNotes;
    }
    application.lastUpdated = new Date();
    await application.save();

    if (status) {
      const notification = await Notification.create({
        userId: application.candidateId,
        message: `Your application for ${application.jobId.title} is now "${status}"`,
        type: 'status',
      });

      const io = req.app.get('io');
      if (io) {
        io.emit('notification', notification);
      }
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

