import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';

export const scheduleInterview = async (req, res) => {
  try {
    const { applicationId, round, date, time, interviewType, meetingLink, notes } = req.body;

    if (!applicationId || !date || !time) {
      return res.status(400).json({ message: 'Application, date, and time are required' });
    }

    const application = await Application.findById(applicationId).populate('jobId');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to schedule interview for this application' });
    }

    const interview = await Interview.create({
      applicationId,
      interviewerId: req.body.interviewerId || req.user._id,
      round: round || 1,
      date,
      time,
      interviewType: interviewType || 'Online',
      meetingLink,
      notes,
    });

    application.status = 'Interview Scheduled';
    application.statusHistory.push({ status: 'Interview Scheduled', changedAt: new Date() });
    application.lastUpdated = new Date();
    await application.save();

    const notification = await Notification.create({
      userId: application.candidateId,
      message: `Interview scheduled for ${application.jobId.title} on ${new Date(date).toLocaleDateString()} at ${time}`,
      type: 'interview',
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('notification', notification);
    }

    res.status(201).json(interview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyInterviews = async (req, res) => {
  try {
    let interviews;

    if (req.user.role === 'candidate') {
      const myApps = await Application.find({ candidateId: req.user._id }).select('_id');
      const appIds = myApps.map((a) => a._id);
      interviews = await Interview.find({ applicationId: { $in: appIds } })
        .populate({ path: 'applicationId', populate: { path: 'jobId', select: 'title' } })
        .populate('interviewerId', 'name email')
        .sort({ date: 1 });
    } else {
      interviews = await Interview.find({ interviewerId: req.user._id })
        .populate({
          path: 'applicationId',
          populate: [
            { path: 'jobId', select: 'title' },
            { path: 'candidateId', select: 'name email' },
          ],
        })
        .sort({ date: 1 });
    }

    res.json(interviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id).populate({
      path: 'applicationId',
      populate: { path: 'jobId' },
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    const fields = ['date', 'time', 'interviewType', 'meetingLink', 'status', 'notes'];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        interview[field] = req.body[field];
      }
    }

    await interview.save();

    const notification = await Notification.create({
      userId: interview.applicationId.candidateId,
      message: `Interview updated for ${interview.applicationId.jobId.title} (${interview.status})`,
      type: 'interview',
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('notification', notification);
    }

    res.json(interview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

