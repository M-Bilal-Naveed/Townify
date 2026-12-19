const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const complaintRoutes = require('./complaintRoutes');
const serviceRequestRoutes = require('./serviceRequestRoutes');
const quotationRoutes = require('./quotationRoutes');
const chatRoutes = require('./chatRoutes');
const restaurantRoutes = require('./restaurantRoutes');
const sosRoutes = require('./sosRoutes');
const notificationRoutes = require('./notificationRoutes');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Townify API is running',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/complaints', complaintRoutes);
router.use('/service-requests', serviceRequestRoutes);
router.use('/quotations', quotationRoutes);
router.use('/chat', chatRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/sos', sosRoutes);
router.use('/notifications', notificationRoutes);

module.exports = router;
