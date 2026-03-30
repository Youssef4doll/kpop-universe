interface ImageDimensions {
  width: number;
  height: number;
}

interface ImageConfig extends ImageDimensions {
  quality?: number;
  format?: 'webp' | 'jpg' | 'png';
}

export const optimizeImage = (src: string, config: ImageConfig) => {
  const { width, height, quality = 75, format = 'webp' } = config;
  
  // For development, return the original image
  if (process.env.NODE_ENV === 'development') {
    return src;
  }

  // In production, you would typically use an image optimization service
  // This is a placeholder for where you'd implement your image optimization logic
  return src;
};

export const getImageDimensions = (src: string): Promise<ImageDimensions> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight
      });
    };
    img.onerror = reject;
    img.src = src;
  });
};

export const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
};

export const preloadImages = async (srcs: string[]): Promise<void> => {
  await Promise.all(srcs.map(preloadImage));
};