const Complaint = require('../models/Complaint');
const { createNotification } = require('../utils/createNotification');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, priority, images, location } = req.body;

  const complaint = await Complaint.create({
    user: req.user._id,
    title,
    description,
    category,
    priority,
    images: images || [],
    location,
  });

  await complaint.populate('user', 'name email phone profileImage');

  res.status(201).json(ApiResponse.created({ complaint }, 'Complaint submitted successfully'));
});

const getComplaints = asyncHandler(async (req, res) => {
  const { status, category, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (req.user.role === 'resident') {
    filter.user = req.user._id;
  }

  if (status) filter.status = status;
  if (category) filter.category = category;

  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('user', 'name email phone profileImage')
      .populate('assignedTo', 'name phone profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10)),
    Complaint.countDocuments(filter),
  ]);

  res.json(
    ApiResponse.ok({
      complaints,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        pages: Math.ceil(total / parseInt(limit, 10)),
      },
    })
  );
});

const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('user', 'name email phone profileImage')
    .populate('assignedTo', 'name phone profileImage');

  if (!complaint) {
    throw ApiError.notFound('Complaint not found');
  }

  if (
    req.user.role === 'resident' &&
    complaint.user._id.toString() !== req.user._id.toString()
  ) {
    throw ApiError.forbidden('Access denied');
  }

  res.json(ApiResponse.ok({ complaint }));
});

const updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    throw ApiError.notFound('Complaint not found');
  }

  const isOwner = complaint.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden('Access denied');
  }

  if (isOwner && !['pending'].includes(complaint.status)) {
    throw ApiError.badRequest('Cannot update complaint after it has been processed');
  }

  const { title, description, category, priority, images, location } = req.body;

  if (title) complaint.title = title;
  if (description) complaint.description = description;
  if (category) complaint.category = category;
  if (priority) complaint.priority = priority;
  if (images) complaint.images = images;
  if (location) complaint.location = location;

  await complaint.save();
  await complaint.populate('user', 'name email phone profileImage');

  res.json(ApiResponse.ok({ complaint }, 'Complaint updated successfully'));
});

const deleteComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    throw ApiError.notFound('Complaint not found');
  }

  const isOwner = complaint.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden('Access denied');
  }

  if (complaint.status !== 'pending' && !isAdmin) {
    throw ApiError.badRequest('Only pending complaints can be deleted');
  }

  await complaint.deleteOne();

  res.json(ApiResponse.ok(null, 'Complaint deleted successfully'));
});

const updateComplaintStatus = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw ApiError.forbidden('Only admins can update complaint status');
  }

  const { status, assignedTo, adminNotes } = req.body;

  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    throw ApiError.notFound('Complaint not found');
  }

  if (status) complaint.status = status;
  if (assignedTo) complaint.assignedTo = assignedTo;
  if (adminNotes) complaint.adminNotes = adminNotes;

  if (status === 'resolved') {
    complaint.resolvedAt = new Date();
  }

  await complaint.save();
  await complaint.populate([
    { path: 'user', select: 'name email phone profileImage' },
    { path: 'assignedTo', select: 'name phone profileImage' },
  ]);

  if (status) {
    await createNotification({
      userId: complaint.user._id,
      title: 'Complaint Status Updated',
      message: `Your complaint "${complaint.title}" is now ${status.replace('_', ' ')}.`,
      type: 'complaint',
      data: { complaintId: complaint._id.toString(), status },
    });
  }

  res.json(ApiResponse.ok({ complaint }, 'Complaint status updated'));
});

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
};
