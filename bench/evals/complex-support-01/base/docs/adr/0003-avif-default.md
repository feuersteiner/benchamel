# ADR 0003: AVIF by default in the image CDN

**Status:** accepted, 2024-01-22

When a browser accepts AVIF and the request names no format, the image CDN returns AVIF. Encoding costs more CPU at the edge, but cached variants are 20 to 30 percent smaller than WebP for photos.
