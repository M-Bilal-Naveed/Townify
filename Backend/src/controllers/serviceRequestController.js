const ServiceRequest = require('../models/ServiceRequest');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const createServiceRequest = asyncHandler(async (req, res) => {
  const { title, description, serviceType, budget, preferredDate, location, images } = req.body;

  const serviceRequest = await ServiceRequest.create({
    user: req.user._id,
    title,
    description,
    serviceType,
    budget,
    preferredDate,
    location,
    images: images || [],
  });

  await serviceRequest.populate('user', 'name email phone profileImage');

  res.status(201).json(
    ApiResponse.created({ serviceRequest }, 'Service request created successfully')
  );
});

const getServiceRequests = asyncHandler(async (req, res) => {
  const { status, serviceType, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (req.user.role === 'resident') {
    filter.user = req.user._id;
  } else if (req.user.role === 'worker') {
    filter.status = { $in: ['open', 'quoted'] };
  }

  if (status) filter.status = status;
  if (serviceType) filter.serviceType = serviceType;

  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const [serviceRequests, total] = await Promise.all([
    ServiceRequest.find(filter)
      .populate('user', 'name email phone profileImage')
      .populate('assignedWorker', 'name phone profileImage workerProfile')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10)),
    ServiceRequest.countDocuments(filter),
  ]);

  res.json(
    ApiResponse.ok({
      serviceRequests,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        pages: Math.ceil(total / parseInt(limit, 10)),
      },
    })
  );
});

const getServiceRequestById = asyncHandler(async (req, res) => {
  const serviceRequest = await ServiceRequest.findById(req.params.id)
    .populate('user', 'name email phone profileImage')
    .populate('assignedWorker', 'name phone profileImage workerProfile')
    .populate('acceptedQuotation');

  if (!serviceRequest) {
    throw ApiError.notFound('Service request not found');
  }

  if (
    req.user.role === 'resident' &&
    serviceRequest.user._id.toString() !== req.user._id.toString()
  ) {
    throw ApiError.forbidden('Access denied');
  }

  res.json(ApiResponse.ok({ serviceRequest }));
});

const updateServiceRequest = asyncHandler(async (req, res) => {
  const serviceRequest = await ServiceRequest.findById(req.params.id);

  if (!serviceRequest) {
    throw ApiError.notFound('Service request not found');
  }

  if (serviceRequest.user.toString() !== req.user._id.toString()) {
    throw ApiError.forbidden('Access denied');
  }

  if (!['open', 'quoted'].includes(serviceRequest.status)) {
    throw ApiError.badRequest('Cannot update service request in current status');
  }

  const { title, description, serviceType, budget, preferredDate, location, images } = req.body;

  if (title) serviceRequest.title = title;
  if (description) serviceRequest.description = description;
  if (serviceType) serviceRequest.serviceType = serviceType;
  if (budget) serviceRequest.budget = budget;
  if (preferredDate) serviceRequest.preferredDate = preferredDate;
  if (location) serviceRequest.location = location;
  if (images) serviceRequest.images = images;

  await serviceRequest.save();

  res.json(ApiResponse.ok({ serviceRequest }, 'Service request updated successfully'));
});

const deleteServiceRequest = asyncHandler(async (req, res) => {
  const serviceRequest = await ServiceRequest.findById(req.params.id);

  if (!serviceRequest) {
    throw ApiError.notFound('Service request not found');
  }

  if (serviceRequest.user.toString() !== req.user._id.toString()) {
    throw ApiError.forbidden('Access denied');
  }

  if (!['open', 'quoted', 'cancelled'].includes(serviceRequest.status)) {
    throw ApiError.badRequest('Cannot delete service request in current status');
  }

  serviceRequest.status = 'cancelled';
  await serviceRequest.save();

  res.json(ApiResponse.ok(null, 'Service request cancelled successfully'));
});

module.exports = {
  createServiceRequest,
  getServiceRequests,
  getServiceRequestById,
  updateServiceRequest,
  deleteServiceRequest,
};
