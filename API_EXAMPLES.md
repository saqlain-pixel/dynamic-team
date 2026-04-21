# API & Data Source Examples

This file provides practical examples of using the Dynamic Team Page with different data sources.

## Quick Start Examples

### 1. Using Default Local JSON

```javascript
// No changes needed - uses team-data.json by default
// Just run:
// python -m http.server 8000
```

### 2. Using Remote API Endpoint

Edit the first few lines of `script.js`:

```javascript
const CONFIG = {
    dataSource: 'https://your-api.com/api/v1/team',
    enableCache: true,
    cacheKey: 'teamData_cache',
    cacheDuration: 3600000,
    maxRetries: 3,
    retryDelay: 1000,
};
```

### 3. Using Public JSON File

```javascript
const CONFIG = {
    dataSource: 'https://example.com/data/team.json',
    // Rest of config...
};
```

---

## Complete Backend Examples

### Node.js + Express

```javascript
// server.js
const express = require('express');
const app = express();

// Enable CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

// Team data endpoint
app.get('/api/v1/team', (req, res) => {
    const teamData = [
        {
            "id": 1,
            "name": "Sarah Johnson",
            "role": "Frontend Developer",
            "image_url": "https://example.com/images/sarah.jpg",
            "bio": "Expert in React and modern JavaScript",
            "email": "sarah@example.com",
            "social_links": {
                "github": "https://github.com/sarahjohnson",
                "linkedin": "https://linkedin.com/in/sarahjohnson"
            }
        },
        // ... more team members
    ];
    
    res.json(teamData);
});

app.listen(3000, () => {
    console.log('API running on http://localhost:3000');
});
```

**Frontend Configuration:**
```javascript
const CONFIG = {
    dataSource: 'http://localhost:3000/api/v1/team',
};
```

### Python + Flask

```python
# app.py
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/api/v1/team', methods=['GET'])
def get_team():
    team_data = [
        {
            "id": 1,
            "name": "Michael Chen",
            "role": "Backend Developer",
            "image_url": "https://example.com/images/michael.jpg",
            "bio": "Full-stack developer specializing in scalable solutions",
            "email": "michael@example.com",
            "social_links": {
                "github": "https://github.com/michaelchen",
                "linkedin": "https://linkedin.com/in/michaelchen"
            }
        },
        # ... more team members
    ]
    return jsonify(team_data)

if __name__ == '__main__':
    app.run(debug=True, port=3000)
```

**Frontend Configuration:**
```javascript
const CONFIG = {
    dataSource: 'http://localhost:3000/api/v1/team',
};
```

### PHP + Laravel

```php
// routes/api.php
Route::get('/team', function () {
    $team = [
        [
            "id" => 1,
            "name" => "Emily Rodriguez",
            "role" => "UI/UX Designer",
            "image_url" => "https://example.com/images/emily.jpg",
            "bio" => "Crafting beautiful and intuitive user experiences",
            "email" => "emily@example.com",
            "social_links" => [
                "github" => "https://github.com/emilyrodriguez",
                "linkedin" => "https://linkedin.com/in/emilyrodriguez"
            ]
        ],
        // ... more team members
    ];
    
    return response()->json($team);
});

// Enable CORS in config/cors.php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_methods' => ['*'],
'allowed_origins' => ['*'],
```

**Frontend Configuration:**
```javascript
const CONFIG = {
    dataSource: 'https://your-app.com/api/team',
};
```

---

## Database Integration Examples

### Node.js + MongoDB

```javascript
// server.js
const express = require('express');
const mongoose = require('mongoose');
const app = express();

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/team_db');

// Team Schema
const teamSchema = new mongoose.Schema({
    id: Number,
    name: String,
    role: String,
    image_url: String,
    bio: String,
    email: String,
    social_links: {
        github: String,
        linkedin: String
    }
});

const Team = mongoose.model('Team', teamSchema);

// API Endpoint
app.get('/api/v1/team', async (req, res) => {
    try {
        const team = await Team.find();
        res.json(team);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000);
```

### Python + PostgreSQL (SQLAlchemy)

```python
# app.py
from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://user:pass@localhost/team_db'
db = SQLAlchemy(app)

class TeamMember(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    role = db.Column(db.String(100))
    image_url = db.Column(db.String(255))
    bio = db.Column(db.String(500))
    email = db.Column(db.String(100))
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'role': self.role,
            'image_url': self.image_url,
            'bio': self.bio,
            'email': self.email,
            'social_links': {
                'github': f'https://github.com/{self.name.lower()}',
                'linkedin': f'https://linkedin.com/in/{self.name.lower()}'
            }
        }

@app.route('/api/v1/team', methods=['GET'])
def get_team():
    team = TeamMember.query.all()
    return jsonify([member.to_dict() for member in team])

if __name__ == '__main__':
    app.run(debug=True)
```

---

## Cloud Deployment Examples

### Firebase Realtime Database

```javascript
// Initialize Firebase in script.js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.0.0/firebase-app.js';
import { getDatabase, ref, onValue } from 'https://www.gstatic.com/firebasejs/10.0.0/firebase-database.js';

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project.firebaseio.com",
    projectId: "your-project"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Custom fetch function for Firebase
async function fetchFromFirebase() {
    return new Promise((resolve, reject) => {
        onValue(ref(db, 'team'), (snapshot) => {
            const data = snapshot.val();
            resolve(Object.values(data));
        }, (error) => {
            reject(error);
        });
    });
}
```

### AWS Lambda + API Gateway

```javascript
// Lambda Function (Python)
import json

def lambda_handler(event, context):
    team_data = [
        {
            "id": 1,
            "name": "David Kim",
            "role": "DevOps Engineer",
            "image_url": "https://example.com/images/david.jpg",
            "bio": "Infrastructure specialist",
            "email": "david@example.com",
            "social_links": {
                "github": "https://github.com/davidkim",
                "linkedin": "https://linkedin.com/in/davidkim"
            }
        }
    ]
    
    return {
        'statusCode': 200,
        'headers': {
            'Access-Control-Allow-Origin': '*',
            'Content-Type': 'application/json'
        },
        'body': json.dumps(team_data)
    }

// Frontend Config:
// dataSource: 'https://your-api-gateway-url.execute-api.us-east-1.amazonaws.com/team'
```

---

## Testing with Mock Data

### Using JSONPlaceholder (No Setup Required)

```javascript
// Modify script.js temporarily for testing:
const CONFIG = {
    dataSource: 'https://jsonplaceholder.typicode.com/users',
    // Note: Requires data mapping since format differs
};

// Add mapping function:
function mapJSONPlaceholder(data) {
    return data.map(user => ({
        id: user.id,
        name: user.name,
        role: 'Team Member',
        image_url: 'https://ui-avatars.com/api/?name=' + user.name,
        bio: user.company.catchPhrase,
        email: user.email,
        social_links: {
            github: '#',
            linkedin: '#'
        }
    }));
}
```

### Using Open APIs

```javascript
// GitHub Users
dataSource: 'https://api.github.com/users/torvalds'

// Random User API
dataSource: 'https://randomuser.me/api/?results=10'

// Public Holidays
dataSource: 'https://date.nager.at/api/v3/publicholidays/2024/US'
```

---

## Advanced Configuration

### Custom Headers (Authentication)

```javascript
// Modify fetchWithTimeout function:
async function fetchWithTimeout(url, timeout = 10000, headers = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            signal: controller.signal,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer YOUR_TOKEN',
                ...headers
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return await response.json();
    } finally {
        clearTimeout(timeoutId);
    }
}
```

### Request with Query Parameters

```javascript
const CONFIG = {
    dataSource: 'https://api.example.com/team?sort=name&limit=50&department=engineering',
};
```

### Conditional Caching

```javascript
function fetchTeamData(forceRefresh = false) {
    if (forceRefresh) {
        clearCache();
    }
    // ... rest of function
}

// Usage: fetchTeamData(true) // Force refresh
```

---

## Troubleshooting

### CORS Error
```javascript
// Add CORS proxy if needed
const CONFIG = {
    dataSource: 'https://cors-anywhere.herokuapp.com/https://api.example.com/team',
};
```

### Authentication Required
```javascript
// In server, add auth check:
app.get('/api/v1/team', authenticate, (req, res) => {
    // ... return data
});

// In frontend, add token:
const token = localStorage.getItem('authToken');
const headers = { 'Authorization': `Bearer ${token}` };
```

### Slow API Response
```javascript
const CONFIG = {
    enableCache: true,        // Enable caching
    cacheDuration: 86400000,  // Cache for 24 hours
    retryDelay: 2000,         // Increase retry delay
};
```

