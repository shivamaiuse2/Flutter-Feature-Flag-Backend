const FeatureFlag = require('../models/FeatureFlag.dev');
const redisCache = require('../services/RedisCache');
const specialDayDetector = require('../services/SpecialDayDetector');
const Joi = require('joi');

class FeatureFlagController {
  // Validation schemas
  static flagSchema = Joi.object({
    name: Joi.string().required().min(3).max(255),
    key: Joi.string().required().min(3).max(255).pattern(/^[a-zA-Z0-9_]+$/),
    description: Joi.string().optional().allow(''),
    enabled: Joi.boolean().default(false),
    value: Joi.object().default({}),
    targeting_rules: Joi.object({
      user_ids: Joi.array().items(Joi.string()).optional(),
      device_types: Joi.array().items(Joi.string().valid('android', 'ios', 'web')).optional(),
      locations: Joi.array().items(Joi.string()).optional(),
      special_days: Joi.array().items(Joi.string()).optional()
    }).default({}),
    schedule: Joi.object({
      start_date: Joi.date().optional(),
      end_date: Joi.date().optional()
    }).default({})
  });

  static async getAllFlags(req, res) {
    try {
      // Try to get from cache first
      let flags = await redisCache.getAllFeatureFlags();
      
      if (!flags) {
        // Fetch from database
        flags = await FeatureFlag.findAll();
        
        // Cache the results
        await redisCache.setAllFeatureFlags(flags, 1800); // Cache for 30 minutes
      }

      res.json({
        success: true,
        data: flags,
        count: flags.length
      });
    } catch (error) {
      console.error('Error fetching feature flags:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch feature flags'
      });
    }
  }

  static async getFlagByKey(req, res) {
    try {
      const { key } = req.params;
      
      // Try to get from cache first
      let flag = await redisCache.getFeatureFlag(key);
      
      if (!flag) {
        // Fetch from database
        flag = await FeatureFlag.findByKey(key);
        
        if (!flag) {
          return res.status(404).json({
            success: false,
            error: 'Feature flag not found'
          });
        }
        
        // Cache the result
        await redisCache.setFeatureFlag(key, flag, 3600); // Cache for 1 hour
      }

      res.json({
        success: true,
        data: flag
      });
    } catch (error) {
      console.error('Error fetching feature flag:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch feature flag'
      });
    }
  }

  static async createFlag(req, res) {
    try {
      // Validate request body
      const { error, value } = this.flagSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          error: error.details[0].message
        });
      }

      // Check if flag with this key already exists
      const existingFlag = await FeatureFlag.findByKey(value.key);
      if (existingFlag) {
        return res.status(409).json({
          success: false,
          error: 'Feature flag with this key already exists'
        });
      }

      // Create the flag
      const flag = await FeatureFlag.create(value);
      
      // Clear cache
      await redisCache.invalidateFeatureFlagsCache();
      
      // Cache the new flag
      await redisCache.setFeatureFlag(flag.key, flag, 3600);

      res.status(201).json({
        success: true,
        data: flag,
        message: 'Feature flag created successfully'
      });
    } catch (error) {
      console.error('Error creating feature flag:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create feature flag'
      });
    }
  }

  static async updateFlag(req, res) {
    try {
      const { id } = req.params;
      const { error, value } = this.flagSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          error: error.details[0].message
        });
      }

      // Check if flag exists
      const existingFlag = await FeatureFlag.findByKey(id);
      if (!existingFlag) {
        return res.status(404).json({
          success: false,
          error: 'Feature flag not found'
        });
      }

      // Update the flag
      const updatedFlag = await FeatureFlag.update(existingFlag.id, value);
      
      // Clear cache
      await redisCache.invalidateFeatureFlagsCache();
      await redisCache.deleteFeatureFlag(updatedFlag.key);
      
      // Cache the updated flag
      await redisCache.setFeatureFlag(updatedFlag.key, updatedFlag, 3600);

      res.json({
        success: true,
        data: updatedFlag,
        message: 'Feature flag updated successfully'
      });
    } catch (error) {
      console.error('Error updating feature flag:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update feature flag'
      });
    }
  }

  static async deleteFlag(req, res) {
    try {
      const { id } = req.params;
      
      // Check if flag exists
      const existingFlag = await FeatureFlag.findByKey(id);
      if (!existingFlag) {
        return res.status(404).json({
          success: false,
          error: 'Feature flag not found'
        });
      }

      // Delete the flag
      await FeatureFlag.delete(existingFlag.id);
      
      // Clear cache
      await redisCache.invalidateFeatureFlagsCache();
      await redisCache.deleteFeatureFlag(id);

      res.json({
        success: true,
        message: 'Feature flag deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting feature flag:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete feature flag'
      });
    }
  }

  static async evaluateFlag(req, res) {
    try {
      const { key } = req.params;
      const { 
        user_id, 
        device_type, 
        location,
        include_special_days = true 
      } = req.query;

      // Build evaluation context
      const context = {
        user_id,
        device_type,
        location
      };

      // Add special day context if requested
      if (include_special_days) {
        const specialDayContext = specialDayDetector.getSpecialDayContext();
        context.special_day = specialDayContext.specialDayKey;
        context.special_day_context = specialDayContext;
      }

      // Evaluate the flag
      const result = await FeatureFlag.evaluateFlag(key, context);

      res.json({
        success: true,
        data: {
          key,
          ...result,
          context: context
        }
      });
    } catch (error) {
      console.error('Error evaluating feature flag:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to evaluate feature flag'
      });
    }
  }

  static async evaluateMultipleFlags(req, res) {
    try {
      const { keys } = req.body;
      const { 
        user_id, 
        device_type, 
        location,
        include_special_days = true 
      } = req.query;

      if (!Array.isArray(keys) || keys.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Keys must be a non-empty array'
        });
      }

      // Build evaluation context
      const context = {
        user_id,
        device_type,
        location
      };

      // Add special day context if requested
      if (include_special_days) {
        const specialDayContext = specialDayDetector.getSpecialDayContext();
        context.special_day = specialDayContext.specialDayKey;
        context.special_day_context = specialDayContext;
      }

      // Evaluate all flags
      const results = {};
      for (const key of keys) {
        results[key] = await FeatureFlag.evaluateFlag(key, context);
      }

      res.json({
        success: true,
        data: results,
        context: context
      });
    } catch (error) {
      console.error('Error evaluating multiple feature flags:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to evaluate feature flags'
      });
    }
  }

  static async getSpecialDayContext(req, res) {
    try {
      const context = specialDayDetector.getSpecialDayContext();
      
      res.json({
        success: true,
        data: context
      });
    } catch (error) {
      console.error('Error getting special day context:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get special day context'
      });
    }
  }

  static async getUpcomingSpecialDays(req, res) {
    try {
      const { limit = 5 } = req.query;
      const upcoming = specialDayDetector.getUpcomingSpecialDays(parseInt(limit));
      
      res.json({
        success: true,
        data: upcoming
      });
    } catch (error) {
      console.error('Error getting upcoming special days:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get upcoming special days'
      });
    }
  }

  // Health check endpoint
  static async healthCheck(req, res) {
    try {
      const dbStatus = await FeatureFlagController.checkDatabaseConnection();
      const redisStatus = await FeatureFlagController.checkRedisConnection();
      const specialDayContext = specialDayDetector.getSpecialDayContext();

      res.json({
        success: true,
        data: {
          status: 'healthy',
          timestamp: new Date().toISOString(),
          database: dbStatus,
          cache: redisStatus,
          special_day_context: specialDayContext
        }
      });
    } catch (error) {
      console.error('Health check failed:', error);
      res.status(500).json({
        success: false,
        error: 'Health check failed'
      });
    }
  }

  static async checkDatabaseConnection() {
    try {
      await FeatureFlag.findAll();
      return { status: 'connected', error: null };
    } catch (error) {
      return { status: 'disconnected', error: error.message };
    }
  }

  static async checkRedisConnection() {
    try {
      const isConnected = await redisCache.exists('health_check_test');
      return { status: isConnected ? 'connected' : 'disconnected', error: null };
    } catch (error) {
      return { status: 'disconnected', error: error.message };
    }
  }
}

module.exports = FeatureFlagController;