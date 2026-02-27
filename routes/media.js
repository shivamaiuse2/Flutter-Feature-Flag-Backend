const express = require('express');
const router = express.Router();
const imageKitService = require('../services/MockImageKitService');
const multer = require('multer');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images, JSON (Lottie), and video files
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/json',
      'video/mp4',
      'video/quicktime',
      'video/webm'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, JSON, and videos are allowed.'));
    }
  }
});

// Upload image
router.post('/upload/image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file provided'
      });
    }

    const { folder = 'feature-flags/images' } = req.body;
    const fileName = req.file.originalname;

    // Convert buffer to base64 for ImageKit
    const base64Image = req.file.buffer.toString('base64');

    const result = await imageKitService.uploadImage(base64Image, fileName, folder);

    res.json({
      success: true,
      data: result,
      message: 'Image uploaded successfully'
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload image'
    });
  }
});

// Upload Lottie animation (JSON)
router.post('/upload/lottie', upload.single('lottie'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No Lottie file provided'
      });
    }

    // Validate JSON
    let jsonData;
    try {
      jsonData = JSON.parse(req.file.buffer.toString('utf8'));
    } catch (jsonError) {
      return res.status(400).json({
        success: false,
        error: 'Invalid JSON file'
      });
    }

    const { folder = 'feature-flags/lottie' } = req.body;
    const fileName = req.file.originalname;

    const result = await imageKitService.uploadLottie(jsonData, fileName, folder);

    res.json({
      success: true,
      data: result,
      message: 'Lottie animation uploaded successfully'
    });
  } catch (error) {
    console.error('Error uploading Lottie:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload Lottie animation'
    });
  }
});

// Upload video
router.post('/upload/video', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No video file provided'
      });
    }

    const { folder = 'feature-flags/videos' } = req.body;
    const fileName = req.file.originalname;

    const result = await imageKitService.uploadVideo(req.file.buffer, fileName, folder);

    res.json({
      success: true,
      data: result,
      message: 'Video uploaded successfully'
    });
  } catch (error) {
    console.error('Error uploading video:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload video'
    });
  }
});

// Upload any file
router.post('/upload/file', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file provided'
      });
    }

    const { folder = 'feature-flags' } = req.body;
    const fileName = req.file.originalname;

    const result = await imageKitService.uploadFile(req.file.buffer, fileName, folder);

    res.json({
      success: true,
      data: result,
      message: 'File uploaded successfully'
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload file'
    });
  }
});

// List files in a folder
router.get('/list/:folder', async (req, res) => {
  try {
    const { folder } = req.params;
    const folderPath = folder || 'feature-flags';
    const { limit = 100 } = req.query;

    const files = await imageKitService.listFiles(folderPath, parseInt(limit));

    res.json({
      success: true,
      data: files,
      count: files.length
    });
  } catch (error) {
    console.error('Error listing files:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to list files'
    });
  }
});

// Get file metadata
router.get('/metadata/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;

    const metadata = await imageKitService.getFileMetadata(fileId);

    res.json({
      success: true,
      data: metadata
    });
  } catch (error) {
    console.error('Error getting file metadata:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get file metadata'
    });
  }
});

// Delete file
router.delete('/delete/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;

    await imageKitService.deleteFile(fileId);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting file:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete file'
    });
  }
});

// Generate optimized URL
router.post('/optimize-url', (req, res) => {
  try {
    const { url, transformations } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'URL is required'
      });
    }

    const optimizedUrl = imageKitService.getOptimizedUrl(url, transformations || {});

    res.json({
      success: true,
      data: {
        originalUrl: url,
        optimizedUrl: optimizedUrl,
        transformations: transformations || {}
      }
    });
  } catch (error) {
    console.error('Error optimizing URL:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to optimize URL'
    });
  }
});

module.exports = router;