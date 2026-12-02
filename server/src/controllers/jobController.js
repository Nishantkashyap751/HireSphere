import Job from '../models/Job.js';
import Company from '../models/Company.js';
import SavedJob from '../models/SavedJob.js';
import Application from '../models/Application.js';

export const createJob = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user._id });
    if (!company) {
      return res.status(400).json({ message: 'Please register your company before posting a job' });
    }

    const { title, description, responsibilities, jobType, experience, salaryRange, requiredSkills, location, deadline, vacancyCount } = req.body;
    if (!title || !description || !location) {
      return res.status(400).json({ message: 'Title, description, and location are required' });
    }

    const job = await Job.create({
      title,
      description,
      responsibilities,
      jobType,
      experience,
      salaryRange,
      requiredSkills,
      location,
      deadline,
      vacancyCount,
      companyId: company._id,
      recruiterId: req.user._id,
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getJobs = async (req, res) => {
  try {
    const { search, location, jobType, experience, companyId, minSalary, page = 1, limit = 10 } = req.query;

    const query = { status: 'open' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { requiredSkills: { $regex: search, $options: 'i' } },
      ];
    }
    if (location) query.location = { $regex: location, $options: 'i' };
    if (jobType) query.jobType = jobType;
    if (experience) query.experience = { $regex: experience, $options: 'i' };
    if (companyId) query.companyId = companyId;
    if (minSalary) query['salaryRange.max'] = { $gte: Number(minSalary) };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('companyId', 'name logo location verificationStatus')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      jobs,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('companyId', 'name logo description location website industry');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    const fields = ['title', 'description', 'responsibilities', 'jobType', 'experience', 'salaryRange', 'requiredSkills', 'location', 'deadline', 'vacancyCount', 'status'];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    }

    await job.save();
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user._id })
      .populate('companyId', 'name')
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleSaveJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    const existing = await SavedJob.findOne({ userId: req.user._id, jobId });

    if (existing) {
      await existing.deleteOne();
      return res.json({ saved: false, message: 'Removed from saved jobs' });
    }

    await SavedJob.create({ userId: req.user._id, jobId });
    res.status(201).json({ saved: true, message: 'Job saved' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSavedJobs = async (req, res) => {
  try {
    const saved = await SavedJob.find({ userId: req.user._id })
      .populate({ path: 'jobId', populate: { path: 'companyId', select: 'name location' } })
      .sort({ createdAt: -1 });
    res.json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRecruiterAnalytics = async (req, res) => {
  try {
    const myJobs = await Job.find({ recruiterId: req.user._id }).select('_id title');
    const jobIds = myJobs.map((j) => j._id);

    const byStatus = await Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const totalApplications = byStatus.reduce((sum, item) => sum + item.count, 0);
    const selectedCount = byStatus.find((s) => s._id === 'Selected')?.count || 0;
    const selectionRate = totalApplications > 0 ? Math.round((selectedCount / totalApplications) * 100) : 0;

    res.json({ byStatus, totalApplications, selectionRate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

