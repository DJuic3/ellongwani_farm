# Image API Documentation

This document describes the API endpoints for accessing website images from the `public/website/` folder.

## Base URL

All API endpoints are prefixed with `/api/v1`

## Endpoints

### 1. Get All Images (Public)

Get a list of all images in the `public/website/` folder.

**Endpoint**: `GET /api/v1/images`

**Authentication**: Not required (public endpoint)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "filename": "9 Tactics To Grow Irish Potatoes.jpeg",
      "url": "http://64.23.132.106:82/website/9%20Tactics%20To%20Grow%20Irish%20Potatoes.jpeg",
      "size": 245678,
      "size_formatted": "240.0 KB",
      "extension": "jpeg",
      "last_modified": "2024-01-15T10:30:00+00:00",
      "mime_type": "image/jpeg"
    },
    {
      "filename": "Pigs.jpeg",
      "url": "http://64.23.132.106:82/website/Pigs.jpeg",
      "size": 123456,
      "size_formatted": "120.6 KB",
      "extension": "jpeg",
      "last_modified": "2024-01-15T10:30:00+00:00",
      "mime_type": "image/jpeg"
    }
  ],
  "count": 2
}
```

### 2. Get Specific Image (Public)

Get information about a specific image by filename.

**Endpoint**: `GET /api/v1/images/{filename}`

**Authentication**: Not required (public endpoint)

**Parameters**:
- `filename`: The name of the image file (URL encoded if it contains special characters)

**Example**:
- `GET /api/v1/images/Pigs.jpeg`
- `GET /api/v1/images/9%20Tactics%20To%20Grow%20Irish%20Potatoes.jpeg` (for files with spaces)

**Response**:
```json
{
  "success": true,
  "data": {
    "filename": "Pigs.jpeg",
    "url": "http://64.23.132.106:82/website/Pigs.jpeg",
    "size": 123456,
    "size_formatted": "120.6 KB",
    "extension": "jpeg",
    "last_modified": "2024-01-15T10:30:00+00:00",
    "mime_type": "image/jpeg"
  }
}
```

## Direct Image Access

Images in the `public/website/` folder are also directly accessible via the web server:

**Direct URL Format**: `http://64.23.132.106:82/website/{filename}`

**Examples**:
- `http://64.23.132.106:82/website/Pigs.jpeg`
- `http://64.23.132.106:82/website/9%20Tactics%20To%20Grow%20Irish%20Potatoes.jpeg`

**Note**: Filenames with special characters (spaces, etc.) should be URL encoded in the direct URL.

## Supported Image Formats

The API recognizes and serves the following image formats:
- JPEG/JPG
- PNG
- GIF
- WebP
- SVG

## Error Responses

### Image Not Found (404)
```json
{
  "success": false,
  "message": "Image not found."
}
```

### Invalid File Type (400)
```json
{
  "success": false,
  "message": "File is not an image."
}
```

## Usage Examples

### Flutter/Dart Example

```dart
import 'package:http/http.dart' as http;
import 'dart:convert';

// Get all images
Future<void> getImages() async {
  final response = await http.get(
    Uri.parse('http://64.23.132.106:82/api/v1/images'),
  );
  
  if (response.statusCode == 200) {
    final data = jsonDecode(response.body);
    if (data['success'] == true) {
      final images = data['data'] as List<dynamic>;
      for (var image in images) {
        print('Image: ${image['filename']}');
        print('URL: ${image['url']}');
      }
    }
  }
}

// Display image in Flutter
Image.network('http://64.23.132.106:82/website/Pigs.jpeg')
```

### JavaScript/TypeScript Example

```typescript
// Get all images
const response = await fetch('http://64.23.132.106:82/api/v1/images');
const data = await response.json();

if (data.success) {
  data.data.forEach((image: any) => {
    console.log(`Image: ${image.filename}`);
    console.log(`URL: ${image.url}`);
  });
}

// Display image in React
<img src="http://64.23.132.106:82/website/Pigs.jpeg" alt="Pigs" />
```

## Mobile App Integration

### Add to API Services

Update `lib/api/api_services.dart`:

```dart
// Images Service
class ImagesService {
  final ApiClient _apiClient = ApiClient();

  // Get all website images (public, no authentication required)
  Future<Map<String, dynamic>> getImages() async {
    return await _apiClient.get('/images', queryParams: null);
  }

  // Get specific image info (public, no authentication required)
  Future<Map<String, dynamic>> getImage(String filename) async {
    final encodedFilename = Uri.encodeComponent(filename);
    return await _apiClient.get('/images/$encodedFilename', queryParams: null);
  }
}
```

### Add to Constants

Update `lib/utils/constants.dart`:

```dart
static const String images = '/images';
```

### Usage in Flutter

```dart
final imagesService = ImagesService();
final response = await imagesService.getImages();

if (response['success'] == true) {
  final images = response['data'] as List<dynamic>;
  // Display images using Image.network(image['url'])
}
```

## Notes

1. **Public Access**: Images are publicly accessible, so no authentication is required
2. **URL Encoding**: Filenames with special characters are automatically URL encoded
3. **Direct Access**: Images can be accessed directly via `/website/{filename}` or through the API
4. **File Size**: File sizes are provided in both bytes and human-readable format
5. **MIME Types**: Proper MIME types are returned for each image format

## Security Considerations

- Images in the `public/website/` folder are publicly accessible
- Consider adding authentication if you need to restrict access
- Validate file types on the server side (already implemented)
- Consider rate limiting for the API endpoints if needed

