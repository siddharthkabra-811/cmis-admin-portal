# CMIS Admin Portal API Documentation

## Base URL
All API endpoints are prefixed with `/api`

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## Endpoints

### 1. User Login
**POST** `/api/auth/login`

Authenticate a user and receive a JWT token (valid for 10 hours).

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "1",
      "username": "admin",
      "email": "admin@cmis.tamu.edu",
      "role": "admin"
    },
    "expiresIn": 36000
  },
  "message": "Login successful"
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Invalid username or password"
}
```

**Default Credentials:**
- Username: `admin`
- Password: `admin123`

---

### 2. Get Event List
**GET** `/api/events`

Retrieve all events. Requires authentication.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "1234567890",
      "title": "Hackathon 2024",
      "description": "Annual coding competition",
      "pdfUrl": "https://example.com/file.pdf",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "updatedAt": "2024-01-15T10:00:00.000Z",
      "createdBy": "1"
    }
  ],
  "message": "Events retrieved successfully"
}
```

---

### 3. Get Event by ID
**GET** `/api/events/[id]`

Retrieve a specific event by its ID. Requires authentication.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "1234567890",
    "title": "Hackathon 2024",
    "description": "Annual coding competition",
    "pdfUrl": "https://example.com/file.pdf",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z",
    "createdBy": "1"
  },
  "message": "Event retrieved successfully"
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "error": "Event not found"
}
```

---

### 4. Add New Event
**POST** `/api/events`

Create a new event. Requires authentication.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Hackathon 2024",
  "description": "Annual coding competition for students",
  "pdfUrl": "https://example.com/file.pdf"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "1234567890",
    "title": "Hackathon 2024",
    "description": "Annual coding competition for students",
    "pdfUrl": "https://example.com/file.pdf",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z",
    "createdBy": "1"
  },
  "message": "Event created successfully"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Title and description are required"
}
```

---

### 5. Get Judges
**GET** `/api/judges`

Retrieve judges. Can be filtered by event description or event ID. Requires authentication.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `event_description` (optional): Filter judges by event description (partial match)
- `event_id` (optional): Filter judges by specific event ID

**Examples:**
- Get all judges: `GET /api/judges`
- Get judges by event ID: `GET /api/judges?event_id=1234567890`
- Get judges by event description: `GET /api/judges?event_description=hackathon`
- Combined: `GET /api/judges?event_id=1234567890&event_description=hackathon`

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "9876543210",
      "name": "Dr. John Smith",
      "email": "john.smith@tamu.edu",
      "eventId": "1234567890",
      "eventDescription": "Annual coding competition for students",
      "createdAt": "2024-01-15T10:00:00.000Z"
    }
  ],
  "message": "Judges retrieved successfully"
}
```

---

### 6. N8n Email Trigger
**POST** `/api/n8n/email-trigger`

Trigger the N8n email pipeline to send emails. Requires authentication.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "eventId": "1234567890",
  "eventTitle": "Hackathon 2024",
  "recipients": [
    "judge1@tamu.edu",
    "judge2@tamu.edu"
  ],
  "subject": "CMIS Event: Hackathon 2024",
  "template": "default"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "success": true,
    "n8nResponse": {},
    "payload": {
      "eventId": "1234567890",
      "eventTitle": "Hackathon 2024",
      "eventDescription": "Annual coding competition for students",
      "recipients": ["judge1@tamu.edu", "judge2@tamu.edu"],
      "subject": "CMIS Event: Hackathon 2024",
      "template": "default",
      "timestamp": "2024-01-15T10:00:00.000Z"
    }
  },
  "message": "Email trigger sent to N8n successfully"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Event ID and recipients array are required"
}
```

**Environment Variable Required:**
- `N8N_WEBHOOK_URL`: The webhook URL for your N8n instance

---

## Error Responses

All endpoints follow a consistent error response format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

**Common HTTP Status Codes:**
- `200 OK`: Request successful
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Missing or invalid authentication token
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## Authentication Token

The JWT token is valid for **10 hours** (36000 seconds). After expiration, you'll need to log in again to get a new token.

**Token Structure:**
- Header: Contains algorithm type
- Payload: Contains user ID, username, and role
- Signature: Ensures token integrity

---

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# JWT Secret Key (REQUIRED - change this in production!)
# Generate a secure random string for production
JWT_SECRET=your-secret-key-change-in-production

# N8n Webhook URL for email triggers (REQUIRED for email trigger endpoint)
# Example: https://your-n8n-instance.com/webhook/email-trigger
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/email-trigger

# AWS S3 Configuration (optional - if using S3 for file uploads)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
S3_BUCKET_NAME=your-bucket-name
```

**Important**: Never commit `.env.local` to version control. It's already in `.gitignore`.

---

## Notes

1. **In-Memory Database**: The current implementation uses in-memory storage. In production, replace `lib/db.ts` with actual database connections (MongoDB, PostgreSQL, etc.).

2. **Password Security**: Default admin password is hashed using bcrypt. Change the default password in production.

3. **JWT Secret**: Change the `JWT_SECRET` environment variable in production to a secure random string. You can generate one using:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. **CORS**: If accessing from a different origin, configure CORS in your Next.js middleware.

5. **Rate Limiting**: Consider implementing rate limiting for production use.

---

## Example Usage with cURL

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Get Events (with token)
```bash
curl -X GET http://localhost:3000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Event
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"title":"New Event","description":"Event description"}'
```

