const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 2000,
    },
    serviceType: {
      type: String,
      required: [true, 'Service type is required'],
      enum: [
        'plumbing',
        'electrical',
        'carpentry',
        'painting',
        'cleaning',
        'gardening',
        'appliance_repair',
        'moving',
        'other',
      ],
      index: true,
    },
    status: {
      type: String,
      enum: ['open', 'quoted', 'accepted', 'in_progress', 'completed', 'cancelled'],
      default: 'open',
      index: true,
    },
    budget: {
      min: { type: Number, min: 0 },
      max: { type: Number, min: 0 },
      currency: { type: String, default: 'PKR' },
    },
    preferredDate: {
      type: Date,
    },
    location: {
      address: String,
      coordinates: {
        type: [Number],
      },
    },
    images: {
      type: [String],
      default: [],
    },
    acceptedQuotation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quotation',
      default: null,
    },
    assignedWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

serviceRequestSchema.index({ user: 1, status: 1, createdAt: -1 });
serviceRequestSchema.index({ serviceType: 1, status: 1 });
serviceRequestSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
