# ChatterBox API Documentation

> Base URL: `http://localhost:5000/api`

All endpoints (except auth) require a Bearer token in the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

---

## Table of Contents
- [Health Check](#health-check)
- [Authentication](#authentication)
- [Users](#users)
- [Conversations](#conversations)
- [Messages](#messages)
- [Groups](#groups)
- [File Upload](#file-upload)
- [Socket.IO Events](#socketio-events)

---

## Health Check

### `GET /api/health`
Check if the API is running.

**Response**
```json
{
  "success": true,
  "message": "ChatterBox API is running",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "environment": "development"
}
```

---

## Authentication

### `POST /api/auth/register`
Create a new user account.

**Body**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| username | string | Yes | 3-30 characters, unique |
| email | string | Yes | Valid email, unique |
| password | string | Yes | Min 6 characters |

**Response** `201 Created`
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "_id": "...", "username": "john", "email": "john@example.com", ... },
    "token": "<jwt_access_token>",
    "refreshToken": "<jwt_refresh_token>"
  }
}
```

### `POST /api/auth/login`
Log in with email and password.

**Body**
| Field | Type | Required |
|-------|------|----------|
| email | string | Yes |
| password | string | Yes |

**Response** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": { "_id": "...", "username": "john", ... },
    "token": "<jwt_access_token>",
    "refreshToken": "<jwt_refresh_token>"
  }
}
```

### `POST /api/auth/refresh`
Refresh the access token.

**Body**
| Field | Type | Required |
|-------|------|----------|
| refreshToken | string | Yes |

**Response** `200 OK`
```json
{
  "success": true,
  "data": {
    "token": "<new_access_token>",
    "refreshToken": "<new_refresh_token>"
  }
}
```

### `POST /api/auth/logout`
Log out the current user. Requires authentication.

**Response** `200 OK`
```json
{ "success": true, "message": "Logged out successfully" }
```

### `GET /api/auth/me`
Get the currently authenticated user's profile.

**Response** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": { "_id": "...", "username": "john", "email": "john@example.com", ... }
  }
}
```

---

## Users

### `GET /api/users/search?q=keyword`
Search users by username or email. Returns max 20 results.

**Query Parameters**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| q | string | Yes | Search keyword (min 1 char) |

**Response** `200 OK`
```json
{
  "success": true,
  "data": {
    "users": [
      { "_id": "...", "username": "jane", "email": "jane@example.com", "profilePicture": "...", "status": "online" }
    ]
  }
}
```

### `GET /api/users/online`
List all currently online users.

### `GET /api/users/:id`
Get a specific user's profile by ID.

### `PUT /api/users/profile`
Update the current user's profile.

**Body** (all optional)
| Field | Type | Description |
|-------|------|-------------|
| username | string | New username |
| bio | string | User bio (max 200 chars) |
| profilePicture | string | URL to profile picture |

**Response** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": { "_id": "...", "username": "john_updated", "bio": "Hello!", ... }
  }
}
```

---

## Conversations

### `GET /api/conversations`
List all conversations for the authenticated user, sorted by most recent.

**Response** `200 OK`
```json
{
  "success": true,
  "data": {
    "conversations": [
      {
        "_id": "...",
        "type": "private",
        "participants": [{ "_id": "...", "username": "john", ... }],
        "lastMessage": { "_id": "...", "content": "Hello!", ... },
        "unreadCount": 3,
        "createdAt": "..."
      }
    ]
  }
}
```

### `POST /api/conversations`
Create or get an existing private conversation.

**Body**
| Field | Type | Required |
|-------|------|----------|
| participantId | string | Yes |

**Response** `200 OK`
```json
{
  "success": true,
  "data": {
    "conversation": { "_id": "...", "type": "private", "participants": [...] }
  }
}
```

### `GET /api/conversations/:id/messages`
Get paginated messages for a conversation.

**Query Parameters**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 30 | Messages per page |

**Response** `200 OK`
```json
{
  "success": true,
  "data": {
    "messages": [
      { "_id": "...", "sender": { "_id": "...", "username": "john" }, "content": "Hi!", ... }
    ]
  },
  "pagination": { "page": 1, "limit": 30, "total": 150, "pages": 5 }
}
```

---

## Messages

### `POST /api/messages`
Send a message (REST fallback; primary path is via Socket.IO).

**Body**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| conversationId | string | Yes | Target conversation ID |
| content | string | No | Text content |
| messageType | string | No | `text`, `image`, `video`, `audio`, `file` |
| replyTo | string | No | Message ID to reply to |
| fileUrl | string | No | URL of uploaded file |
| fileName | string | No | Original file name |
| fileSize | number | No | File size in bytes |

### `PUT /api/messages/:id`
Edit a message (own messages only).

**Body**
| Field | Type | Required |
|-------|------|----------|
| content | string | Yes |

### `DELETE /api/messages/:id`
Soft-delete a message (own messages only).

### `PUT /api/messages/:id/read`
Mark a message as read.

### `GET /api/messages/search?q=keyword&conversationId=xxx`
Search messages within a conversation.

**Query Parameters**
| Param | Type | Required |
|-------|------|----------|
| q | string | Yes |
| conversationId | string | Yes |

---

## Groups

### `POST /api/groups`
Create a new group.

**Body**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Group name (3-50 chars) |
| description | string | No | Group description |
| members | string[] | Yes | Array of user IDs |
| profilePicture | string | No | Group avatar URL |

### `GET /api/groups`
List all groups the user belongs to.

### `GET /api/groups/:id`
Get group details.

### `PUT /api/groups/:id`
Update group info (admin only).

### `POST /api/groups/:id/members`
Add a member to the group (admin/moderator).

**Body**
| Field | Type | Required |
|-------|------|----------|
| userId | string | Yes |
| role | string | No |

### `DELETE /api/groups/:id/members/:userId`
Remove a member (admin only).

### `POST /api/groups/:id/leave`
Leave a group.

### `DELETE /api/groups/:id`
Delete the group (admin only).

---

## File Upload

### `POST /api/upload`
Upload a file to Cloudinary.

**Content-Type:** `multipart/form-data`

**Body**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| file | File | Yes | Max 10MB |

**Response** `200 OK`
```json
{
  "success": true,
  "data": {
    "url": "https://res.cloudinary.com/...",
    "publicId": "chatterbox/abc123",
    "fileName": "photo.jpg",
    "fileSize": 204800,
    "fileType": "image/jpeg"
  }
}
```

---

## Socket.IO Events

Connect to: `ws://localhost:5000` with auth token:
```javascript
const socket = io('http://localhost:5000', {
  auth: { token: 'your_jwt_token' }
});
```

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `message:send` | `{ conversationId, content, messageType?, fileUrl?, fileName? }` | Send a message |
| `message:read` | `{ messageId, conversationId }` | Mark message as read |
| `message:edit` | `{ messageId, content }` | Edit own message |
| `message:delete` | `{ messageId }` | Delete own message |
| `typing:start` | `{ conversationId }` | Start typing indicator |
| `typing:stop` | `{ conversationId }` | Stop typing indicator |
| `conversation:join` | `conversationId` | Join conversation room |
| `conversation:leave` | `conversationId` | Leave conversation room |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `message:receive` | `Message object` | New message received |
| `message:edited` | `{ messageId, content }` | Message was edited |
| `message:deleted` | `{ messageId }` | Message was deleted |
| `message:read` | `{ messageId, userId, readAt }` | Message read receipt |
| `user:online` | `{ userId }` | User came online |
| `user:offline` | `{ userId, lastSeen }` | User went offline |
| `user:typing` | `{ userId, conversationId, username }` | User is typing |
| `user:stopTyping` | `{ userId, conversationId }` | User stopped typing |
| `users:online` | `{ users: string[] }` | Initial online users list |
| `notification:new` | `{ type, message, data }` | New notification |
| `error` | `{ message }` | Error occurred |

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Error description",
  "stack": "..." // only in development
}
```

Common status codes:
- `400` — Bad Request (validation error)
- `401` — Unauthorized (missing/invalid token)
- `403` — Forbidden (insufficient permissions)
- `404` — Not Found
- `429` — Too Many Requests (rate limited)
- `500` — Internal Server Error

---

## Rate Limiting

- General API: 100 requests per 15 minutes per IP
- Auth endpoints: stricter limits apply
