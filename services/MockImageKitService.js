// Mock ImageKit service for development
class MockImageKitService {
  async uploadFile(fileBuffer, fileName, folder = 'feature-flags') {
    // Mock implementation - just return a placeholder URL
    return {
      fileId: `mock_${Date.now()}`,
      url: `https://example.com/${folder}/${fileName}`,
      thumbnailUrl: `https://example.com/${folder}/thumb_${fileName}`,
      height: 1080,
      width: 1920,
      size: fileBuffer.length,
      filePath: `${folder}/${fileName}`
    };
  }

  async uploadImage(base64Image, fileName, folder = 'feature-flags/images') {
    return {
      fileId: `mock_${Date.now()}`,
      url: `https://example.com/${folder}/${fileName}`,
      thumbnailUrl: `https://example.com/${folder}/thumb_${fileName}`,
      height: 1080,
      width: 1920
    };
  }

  async uploadLottie(jsonData, fileName, folder = 'feature-flags/lottie') {
    return {
      fileId: `mock_${Date.now()}`,
      url: `https://example.com/${folder}/${fileName}`,
      filePath: `${folder}/${fileName}`
    };
  }

  async uploadVideo(fileBuffer, fileName, folder = 'feature-flags/videos') {
    return {
      fileId: `mock_${Date.now()}`,
      url: `https://example.com/${folder}/${fileName}`,
      thumbnailUrl: `https://example.com/${folder}/thumb_${fileName}`,
      height: 1080,
      width: 1920,
      size: fileBuffer.length
    };
  }

  async deleteFile(fileId) {
    return true;
  }

  async getUrl(fileId) {
    return `https://example.com/file/${fileId}`;
  }

  async listFiles(folder = 'feature-flags', limit = 100) {
    return [];
  }

  async getFileMetadata(fileId) {
    return {
      fileId: fileId,
      name: 'mock-file.jpg',
      url: `https://example.com/file/${fileId}`,
      size: 1024,
      uploadedOn: new Date().toISOString()
    };
  }

  getOptimizedUrl(url, transformations = {}) {
    const transformString = Object.entries(transformations)
      .map(([key, value]) => `${key}-${value}`)
      .join(',');
    
    if (transformString) {
      return url.replace('/tr:', `/tr:${transformString}:`);
    }
    return url;
  }
}

module.exports = new MockImageKitService();