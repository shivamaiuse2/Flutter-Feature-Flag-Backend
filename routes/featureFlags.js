const express = require('express');
const router = express.Router();
const FeatureFlagController = require('../controllers/FeatureFlagController');

// Health check (must be before :key route)
router.get('/health', FeatureFlagController.healthCheck);

// Feature Flag CRUD routes
router.get('/', FeatureFlagController.getAllFlags);
router.get('/:key', FeatureFlagController.getFlagByKey);
router.post('/', FeatureFlagController.createFlag);
router.put('/:id', FeatureFlagController.updateFlag);
router.delete('/:id', FeatureFlagController.deleteFlag);

// Feature Flag evaluation routes
router.get('/evaluate/:key', FeatureFlagController.evaluateFlag);
router.post('/evaluate/batch', FeatureFlagController.evaluateMultipleFlags);

// Special day routes
router.get('/special-days/context', FeatureFlagController.getSpecialDayContext);
router.get('/special-days/upcoming', FeatureFlagController.getUpcomingSpecialDays);

module.exports = router;