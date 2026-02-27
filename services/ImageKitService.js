const ImageKit = require('imagekit');

class ImageKitService {
  constructor() {
    this.imagekit = new ImageKit({
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
    });
  }

  async uploadFile(fileBuffer, fileName, folder = 'feature-flags') {
    try {
      const result = await this.imagekit.upload({
        file: fileBuffer, // base64 encoded string or Buffer
        fileName: fileName,
        folder: folder,
        useUniqueFileName: true,
        isPrivateFile: false,
        tags: ['feature-flag', 'dynamic-ui']
      });

      return {
        fileId: result.fileId,
        url: result.url,
        thumbnailUrl: result.thumbnailUrl,
        height: result.height,
        width: result.width,
        size: result.size,
        filePath: result.filePath
      };
    } catch (error) {
      console.error('Error uploading file to ImageKit:', error);
      throw error;
    }
  }

  async uploadImage(base64Image, fileName, folder = 'feature-flags/images') {
    try {
      const result = await this.imagekit.upload({
        file: base64Image,
        fileName: fileName,
        folder: folder,
        useUniqueFileName: true
      });

      return {
        fileId: result.fileId,
        url: result.url,
        thumbnailUrl: result.thumbnailUrl,
        height: result.height,
        width: result.width
      };
    } catch (error) {
      console.error('Error uploading image to ImageKit:', error);
      throw error;
    }
  }

  async uploadLottie(jsonData, fileName, folder = 'feature-flags/lottie') {
    try {
      // Convert JSON to base64
      const base64Data = Buffer.from(JSON.stringify(jsonData)).toString('base64');
      
      const result = await this.imagekit.upload({
        file: base64Data,
        fileName: fileName,
        folder: folder,
        useUniqueFileName: true
      });

      return {
        fileId: result.fileId,
        url: result.url,
        filePath: result.filePath
      };
    } catch (error) {
      console.error('Error uploading Lottie to ImageKit:', error);
      throw error;
    }
  }

  async uploadVideo(fileBuffer, fileName, folder = 'feature-flags/videos') {
    try {
      const result = await this.imagekit.upload({
        file: fileBuffer,
        fileName: fileName,
        folder: folder,
        useUniqueFileName: true
      });

      return {
        fileId: result.fileId,
        url: result.url,
        thumbnailUrl: result.thumbnailUrl,
        height: result.height,
        width: result.width,
        size: result.size
      };
    } catch (error) {
      console.error('Error uploading video to ImageKit:', error);
      throw error;
    }
  }

  async deleteFile(fileId) {
    try {
      await this.imagekit.deleteFile(fileId);
      return true;
    } catch (error) {
      console.error('Error deleting file from ImageKit:', error);
      throw error;
    }
  }

  async getUrl(fileId) {
    try {
      const result = await this.imagekit.getFileDetails(fileId);
      return result.url;
    } catch (error) {
      console.error('Error getting file URL from ImageKit:', error);
      throw error;
    }
  }

  async listFiles(folder = 'feature-flags', limit = 100) {
    try {
      const result = await this.imagekit.listFiles({
        path: folder,
        limit: limit
      });

      return result.map(file => ({
        fileId: file.fileId,
        name: file.name,
        url: file.url,
        size: file.size,
        uploadedOn: file.uploadedOn
      }));
    } catch (error) {
      console.error('Error listing files from ImageKit:', error);
      throw error;
    }
  }

  async getFileMetadata(fileId) {
    try {
      const result = await this.imagekit.getFileMetadata(fileId);
      return result;
    } catch (error) {
      console.error('Error getting file metadata from ImageKit:', error);
      throw error;
    }
  }

  // Utility method to generate optimized URLs
  getOptimizedUrl(url, transformations = {}) {
    try {
      const transformString = Object.entries(transformations)
        .map(([key, value]) => `${key}-${value}`)
        .join(',');

      if (transformString) {
        return url.replace('/tr:', `/tr:${transformString}:`);
      }
      return url;
    } catch (error) {
      console.error('Error generating optimized URL:', error);
      return url;
    }
  }
}

module.exports = new ImageKitService();