import cloudinary from '../config/cloudinary.js';

export const uploadBufferToCloudinary = (buffer, { folder, resourceType = 'image', format } = {}) =>
  new Promise((resolve, reject) => {
    const options = {
      folder,
      resource_type: resourceType,
      access_mode: 'public',
      use_filename: true,
      unique_filename: true,
      overwrite: false,
    };
    if (format) options.format = format;

    const stream = cloudinary.uploader.upload_stream(options, (error, result) =>
      error ? reject(error) : resolve(result)
    );
    stream.end(buffer);
  });
