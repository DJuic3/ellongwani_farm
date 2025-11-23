# Policy API Documentation

This document describes the API endpoints for accessing company policies in the Ellongwani Farm Management System.

## Base URL

All API endpoints are prefixed with `/api/v1`

## Authentication

- **Public Endpoints**: Markdown policy endpoints do not require authentication
- **Protected Endpoints**: Database policy endpoints require authentication via Sanctum token

## Endpoints

### 1. Get All Policies (Protected)

Get all available policies (both markdown files and database policies).

**Endpoint**: `GET /api/v1/policies`

**Authentication**: Required (Bearer token)

**Response**:
```json
{
  "success": true,
  "data": {
    "markdown_policies": [
      {
        "type": "markdown",
        "slug": "code-of-conduct",
        "title": "Code of Conduct",
        "description": "Our commitment to providing a safe...",
        "file_size": 12345,
        "last_modified": "2024-01-15T10:30:00+00:00"
      },
      {
        "type": "markdown",
        "slug": "safety-policy",
        "title": "Safety Policy",
        "description": "Comprehensive approach to safety...",
        "file_size": 23456,
        "last_modified": "2024-01-15T10:30:00+00:00"
      },
      {
        "type": "markdown",
        "slug": "terms-and-conditions",
        "title": "Terms and Conditions",
        "description": "Agreement to terms...",
        "file_size": 34567,
        "last_modified": "2024-01-15T10:30:00+00:00"
      }
    ],
    "database_policies": [
      {
        "id": 1,
        "type": "database",
        "title": "Employee Handbook",
        "description": "Company employee handbook",
        "category": "hr",
        "version": 1,
        "effective_date": "2024-01-01",
        "expiry_date": null,
        "created_at": "2024-01-01T00:00:00.000000Z",
        "updated_at": "2024-01-01T00:00:00.000000Z"
      }
    ]
  }
}
```

### 2. Get Specific Policy (Protected)

Get a specific policy by type (for markdown) or ID (for database).

**Endpoint**: `GET /api/v1/policies/{typeOrId}`

**Authentication**: Required (Bearer token)

**Parameters**:
- `typeOrId`: Either a policy type slug (`code-of-conduct`, `safety-policy`, `terms-and-conditions`) or a database policy ID

**Examples**:
- `GET /api/v1/policies/code-of-conduct` - Get Code of Conduct markdown
- `GET /api/v1/policies/1` - Get database policy with ID 1

**Response (Markdown Policy)**:
```json
{
  "success": true,
  "data": {
    "type": "markdown",
    "slug": "code-of-conduct",
    "title": "Code of Conduct",
    "description": "Our commitment to providing a safe...",
    "content": "# Code of Conduct\n\n## Our Commitment\n\n...",
    "file_size": 12345,
    "last_modified": "2024-01-15T10:30:00+00:00"
  }
}
```

**Response (Database Policy)**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "type": "database",
    "title": "Employee Handbook",
    "description": "Company employee handbook",
    "content": "Full policy content in markdown or HTML...",
    "category": "hr",
    "status": "active",
    "version": 1,
    "effective_date": "2024-01-01",
    "expiry_date": null,
    "created_by": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "approved_by": {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
    },
    "approved_at": "2024-01-01T00:00:00.000000Z",
    "created_at": "2024-01-01T00:00:00.000000Z",
    "updated_at": "2024-01-01T00:00:00.000000Z"
  }
}
```

### 3. Get Policies by Category (Protected)

Get all database policies filtered by category.

**Endpoint**: `GET /api/v1/policies/category/{category}`

**Authentication**: Required (Bearer token)

**Parameters**:
- `category`: Policy category (`hr`, `safety`, `code_of_conduct`, `it`, `financial`, `other`)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": "database",
      "title": "Employee Handbook",
      "description": "Company employee handbook",
      "category": "hr",
      "version": 1,
      "effective_date": "2024-01-01",
      "expiry_date": null,
      "created_at": "2024-01-01T00:00:00.000000Z"
    }
  ]
}
```

### 4. Get All Markdown Policies (Public)

Get all markdown file policies without authentication.

**Endpoint**: `GET /api/v1/policies/markdown`

**Authentication**: Not required

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "type": "markdown",
      "slug": "code-of-conduct",
      "title": "Code of Conduct",
      "description": "Our commitment to providing a safe...",
      "file_size": 12345,
      "last_modified": "2024-01-15T10:30:00+00:00"
    },
    {
      "type": "markdown",
      "slug": "safety-policy",
      "title": "Safety Policy",
      "description": "Comprehensive approach to safety...",
      "file_size": 23456,
      "last_modified": "2024-01-15T10:30:00+00:00"
    },
    {
      "type": "markdown",
      "slug": "terms-and-conditions",
      "title": "Terms and Conditions",
      "description": "Agreement to terms...",
      "file_size": 34567,
      "last_modified": "2024-01-15T10:30:00+00:00"
    }
  ]
}
```

### 5. Get Specific Markdown Policy (Public)

Get a specific markdown policy without authentication.

**Endpoint**: `GET /api/v1/policies/markdown/{type}`

**Authentication**: Not required

**Parameters**:
- `type`: Policy type slug (`code-of-conduct`, `safety-policy`, `terms-and-conditions`)

**Response**:
```json
{
  "success": true,
  "data": {
    "type": "markdown",
    "slug": "code-of-conduct",
    "title": "Code of Conduct",
    "description": "Our commitment to providing a safe...",
    "content": "# Code of Conduct\n\n## Our Commitment\n\n...",
    "file_size": 12345,
    "last_modified": "2024-01-15T10:30:00+00:00"
  }
}
```

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "message": "Error message here",
  "error": "Detailed error (only in debug mode)"
}
```

**Common HTTP Status Codes**:
- `200` - Success
- `400` - Bad Request (invalid parameters)
- `401` - Unauthorized (missing or invalid token)
- `404` - Not Found (policy doesn't exist)
- `500` - Internal Server Error

## Usage Examples

### Flutter/Dart Example

```dart
// Get all policies (authenticated)
final response = await http.get(
  Uri.parse('https://your-api.com/api/v1/policies'),
  headers: {
    'Authorization': 'Bearer $token',
    'Accept': 'application/json',
  },
);

// Get specific markdown policy (public)
final response = await http.get(
  Uri.parse('https://your-api.com/api/v1/policies/markdown/code-of-conduct'),
  headers: {
    'Accept': 'application/json',
  },
);
```

### JavaScript/TypeScript Example

```typescript
// Get all policies (authenticated)
const response = await fetch('https://your-api.com/api/v1/policies', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/json',
  },
});

// Get specific markdown policy (public)
const response = await fetch('https://your-api.com/api/v1/policies/markdown/code-of-conduct', {
  headers: {
    'Accept': 'application/json',
  },
});
```

## Policy Types

### Markdown Policies (Public)
- `code-of-conduct` - Code of Conduct document
- `safety-policy` - Safety Policy document
- `terms-and-conditions` - Terms and Conditions document

### Database Policy Categories
- `hr` - Human Resources policies
- `safety` - Safety policies
- `code_of_conduct` - Code of conduct policies
- `it` - IT policies
- `financial` - Financial policies
- `other` - Other policies

## Notes

1. **Markdown Content**: The `content` field contains raw markdown text. You'll need to render it using a markdown renderer in your mobile app.

2. **Caching**: Consider caching policy content in your mobile app, as policies don't change frequently. Use the `last_modified` timestamp to check for updates.

3. **Offline Support**: For better UX, consider downloading and storing policies locally for offline access.

4. **Content Format**: All policy content is in Markdown format. You may want to use a library like `flutter_markdown` (Flutter) or similar for your platform to render the content.

## Mobile App Integration Tips

1. **Display Policies**: Create a policies screen that lists all available policies
2. **Policy Viewer**: Create a detail screen that displays the markdown content with proper formatting
3. **Search**: Implement search functionality to find specific policies
4. **Favorites**: Allow users to bookmark frequently accessed policies
5. **Acceptance Tracking**: Track which policies users have read/accepted (store locally or send to backend)

