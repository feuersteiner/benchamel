# image-cdn

Resizes and re-encodes images on request: `/_img/<path>?w=640&fmt=avif`. Results are cached at the edge by the normalized parameters, so `w=640&fmt=avif` and `fmt=avif&w=640` share one entry.
