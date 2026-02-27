const express = require('express');
const router = express.Router();
const imageKitService = require('../services/MockImageKitService');

// Upload image
router.post('/upload/image', async (req, res) => {
  try {
    const { image, folder = 'feature-flags/images', fileName } = req.body;

    if (!image) {
      return res.status(400).json({
        success: false,
        error: 'No image data provided'
      });
    }

    const result = await imageKitService.uploadImage(image, fileName || 'uploaded-image.jpg', folder);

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

// Upload Lottie animation
router.post('/upload/lottie', async (req, res) => {
  try {
    const { lottie, folder = 'feature-flags/lottie', fileName } = req.body;

    if (!lottie) {
      return res.status(400).json({
        success: false,
        error: 'No Lottie data provided'
      });
    }

    const result = await imageKitService.uploadLottie(lottie, fileName || 'animation.json', folder);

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
router.post('/upload/video', async (req, res) => {
  try {
    const { video, folder = 'feature-flags/videos', fileName } = req.body;

    if (!video) {
      return res.status(400).json({
        success: false,
        error: 'No video data provided'
      });
    }

    // Convert base64 to buffer if needed
    let videoBuffer = video;
    if (typeof video === 'string' && video.startsWith('data:')) {
      const base64Data = video.split(',')[1];
      videoBuffer = Buffer.from(base64Data, 'base64');
    }

    const result = await imageKitService.uploadVideo(videoBuffer, fileName || 'video.mp4', folder);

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

// List files
router.get('/list', async (req, res) => {
  try {
    const { folder = 'feature-flags', limit = 100 } = req.query;

    const files = await imageKitService.listFiles(folder, parseInt(limit));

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