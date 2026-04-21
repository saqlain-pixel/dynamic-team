# Backend API Setup Guide

This project includes an optional **Node.js Express API** for serving team data dynamically.

## Quick Start

### Option 1: Static JSON File (No Setup Required)
The frontend loads data from `team-data.json` by default. This works with **Live Server** or any HTTP server.

**No installation needed** — just use Live Server!

---

### Option 2: Node.js Express API (Recommended for Backend)

#### Prerequisites
- **Node.js** installed (download from https://nodejs.org/)

#### Installation & Running

**1. Install dependencies:**
```bash
npm install
```

**2. Start the server:**
```bash
npm start
```

The API will run on: **http://localhost:3000**

**3. Update the frontend to use the API:**
Edit `script.js` and change:
```javascript
// FROM:
dataSource: 'team-data.json',

// TO:
dataSource: 'http://localhost:3000/api/team',
```

**4. Open the frontend:**
- Visit: **http://localhost:3000**

---

## API Endpoints

### Get All Team Members
```
GET http://localhost:3000/api/team
```

**Query Parameters:**
- `search` - Filter by name or role
- `role` - Filter by specific role
- `limit` - Limit results

**Examples:**
```bash
# All team members
curl http://localhost:3000/api/team

# Search for developers
curl http://localhost:3000/api/team?search=Developer

# Filter by role
curl http://localhost:3000/api/team?role=Frontend%20Developer

# Limit to 3 results
curl http://localhost:3000/api/team?limit=3
```

### Get Specific Team Member
```
GET http://localhost:3000/api/team/:id
```

**Example:**
```bash
curl http://localhost:3000/api/team/1
```

### Get All Roles
```
GET http://localhost:3000/api/roles
```

### Health Check
```
GET http://localhost:3000/api/health
```

---

## Development Mode (Auto-Reload)

For development with auto-restart on file changes:
```bash
npm run dev
```

This requires `nodemon` (installed as dev dependency).

---

## Switching Between Data Sources

**In `script.js`, line 3-6:**

```javascript
// Option 1: Local JSON file
dataSource: 'team-data.json',

// Option 2: Node.js API
// dataSource: 'http://localhost:3000/api/team',

// Option 3: Remote API
// dataSource: 'https://api.example.com/team',
```

Simply uncomment the option you want to use.

---

## Response Format

### API Response (with Node.js)
```json
{
  "success": true,
  "count": 6,
  "data": [
    {
      "id": 1,
      "name": "Sarah Johnson",
      "role": "Frontend Developer",
      "image_url": "images/sarah.jpg",
      "bio": "Expert in React and modern JavaScript...",
      "email": "sarah.johnson@company.com",
      "social_links": {
        "github": "https://github.com",
        "linkedin": "https://linkedin.com/in/sarahjohnson"
      }
    },
    ...
  ]
}
```

### JSON File Response (direct)
```json
[
  {
    "id": 1,
    "name": "Sarah Johnson",
    ...
  },
  ...
]
```

**The frontend automatically handles both formats!**

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `npm: command not found` | Install Node.js from https://nodejs.org/ |
| `Port 3000 already in use` | Change `PORT` in `server.js` or kill the process using port 3000 |
| `Cannot find module 'express'` | Run `npm install` first |
| `CORS error` | Make sure the API server is running and accessible |

---

## Next Steps

- **Add database:** Replace JSON file with MongoDB, PostgreSQL, etc.
- **Add authentication:** Implement JWT for secure API access
- **Add endpoints:** Create POST/PUT/DELETE for managing team members
- **Deploy:** Host on Heroku, Vercel, or AWS

---

## File Structure
```
dynamic_team_page/
├── index.html          # Frontend (no changes needed)
├── script.js           # Frontend logic
├── styles.css          # Frontend styles
├── team-data.json      # Team member data
├── server.js           # Express API backend
├── package.json        # Node.js dependencies
└── images/             # Team member images
```
