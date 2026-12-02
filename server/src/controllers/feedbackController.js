import InterviewFeedback from '../models/InterviewFeedback.js';
import Interview from '../models/Interview.js';

export const submitFeedback = async (req, res) => {
  try {
    const { interviewId, ratings, comments, recommendation } = req.body;

    if (!interviewId || !ratings) {
      return res.status(400).json({ message: 'Interview ID and ratings are required' });
    }

    const interview = await Interview.findById(interviewId);
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    const totalScore =
      Number(ratings.technicalKnowledge || 0) +
      Number(ratings.problemSolving || 0) +
      Number(ratings.communication || 0) +
      Number(ratings.practicalSkills || 0) +
      Number(ratings.confidenceApproach || 0);

    const feedback = await InterviewFeedback.create({
      interviewId,
      interviewerId: req.user._id,
      ratings,
      totalScore,
      comments,
      recommendation,
    });

    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFeedbackByInterview = async (req, res) => {
  try {
    const feedbacks = await InterviewFeedback.find({ interviewId: req.params.interviewId })
      .populate('interviewerId', 'name email')
      .sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

