import Company from '../models/Company.js';
import { notifyAdmins } from '../utils/notify.js';
import { uploadBufferToCloudinary } from '../utils/cloudinaryUpload.js';

export const createCompany = async (req, res) => {
  try {
    const { name, description, industry, location, website } = req.body;

    if (!name || !description) {
      return res.status(400).json({ message: 'Company name and description are required' });
    }

    const existing = await Company.findOne({ recruiterId: req.user._id });
    if (existing) {
      return res.status(400).json({ message: 'You already have a registered company' });
    }

    let logo;
    if (req.file) {
      const result = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'hiresphere/logos',
      });
      logo = result.secure_url;
    }

    const company = await Company.create({
      name,
      description,
      industry,
      location,
      website,
      logo,
      recruiterId: req.user._id,
    });

    await notifyAdmins(req, `New company "${company.name}" registered for verification`, 'company');

    res.status(201).json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyCompany = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id).populate('recruiterId', 'name email');
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    if (company.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this company' });
    }

    const fields = ['name', 'description', 'industry', 'location', 'website'];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    }

    if (req.file) {
      const result = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'hiresphere/logos',
      });
      company.logo = result.secure_url;
    }

    await company.save();
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

