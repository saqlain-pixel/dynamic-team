# Data Source & Fetch API Documentation

## Overview

The Dynamic Team Page uses the Fetch API to load team member data dynamically. It supports both local JSON files and remote API endpoints.

## Data Sources

### Option 1: Local JSON File (Default)

The default setup fetches from a local `team-data.json` file:

```javascript
// In script.js - Line 1-8 (CONFIG)
const CONFIG = {
    dataSource: 'team-data.json',
    // ... other settings
};
```

**Pros:**
- No external dependencies
- Works offline
- Fast loading (no network latency)

**Usage:**
```bash
python -m http.server 8000
# Navigate to http://localhost:8000
```

### Option 2: Remote API Endpoint

Change the `dataSource` to any API endpoint:

```javascript
const CONFIG = {
    dataSource: 'https://api.example.com/v1/team',
    // dataSource: 'https://jsonplaceholder.typicode.com/users', // Example
};
```

**Example API Response Format:**
```json
[
  {
    "id": 1,
    "name": "John Doe",
    "role": "Frontend Developer",
    "image_url": "https://example.com/images/john.jpg",
    "bio": "Expert in React and modern JavaScript",
    "email": "john@example.com",
    "social_links": {
      "github": "https://github.com/johndoe",
      "linkedin": "https://linkedin.com/in/johndoe"
    }
  }
]
```

## Configuration Options

```javascript
const CONFIG = {
    // ====== DATA SOURCE ======
    // Local file or remote API endpoint
    dataSource: 'team-data.json',
    
    // ====== CACHING ======
    enableCache: true,              // Enable/disable localStorage caching
    cacheKey: 'teamData_cache',     // LocalStorage key name
    cacheDuration: 3600000,         // Cache duration in milliseconds (1 hour)
    
    // ====== RETRY LOGIC ======
    maxRetries: 3,                  // Number of retry attempts on failure
    retryDelay: 1000,               // Delay between retries (milliseconds)
};
```

## Fetch Flow Diagram

```
┌─ Page Load
├─ Check localStorage cache
│  ├─ If valid → Render cached data
│  └─ If expired/missing → Fetch new data
├─ Fetch from dataSource
├─ Validate data structure
├─ Cache data in localStorage
└─ Render team members
```

## Main Functions

### fetchTeamData(retryCount = 0)
Primary function to fetch and render team data.
- Implements retry logic on failure
- Checks cache before fetching
- Validates data structure
- Handles errors gracefully

```javascript
// Manual fetch call
fetchTeamData();
```

### fetchWithTimeout(url, timeout)
Fetch wrapper with timeout protection to prevent hanging requests.

```javascript
const data = await fetchWithTimeout('https://api.example.com/team', 10000);
```

### validateTeamData(teamData)
Ensures data has all required fields:
- `id` (number)
- `name` (string)
- `role` (string)
- `bio` (string)
- `image_url` (string)

```javascript
validateTeamData(teamData); // Throws error if invalid
```

## Cache Management

### cacheData(data)
Saves team data to localStorage with timestamp.

```javascript
cacheData(teamData);
```

### getCachedData()
Retrieves valid cached data.

```javascript
const cached = getCachedData();
if (cached) {
    renderTeamMembers(cached);
}
```

### clearCache()
Clear cached data and re-fetch.

```javascript
clearCache();
fetchTeamData();
```

## Public API

### refreshTeamData()
Manually refresh data (clears cache and re-fetches).

```javascript
// HTML: <button onclick="refreshTeamData()">Refresh</button>
refreshTeamData();
```

### changeDataSource(newDataSource)
Change data source and reload.

```javascript
changeDataSource('https://api.example.com/v1/team');
changeDataSource('team-data.json'); // Switch back to local
```

## Error Handling

The app handles multiple error scenarios:

1. **Network Error** → Retry logic (max 3 attempts)
2. **Timeout** → 10-second timeout, then retry
3. **Invalid JSON** → Shows error message
4. **Missing Fields** → Validation error with details
5. **Empty Array** → "No team members found" message

Error messages are displayed to users with fallback to console logs.

## Real-World Examples

### Example 1: GitHub Users API

```javascript
const CONFIG = {
    dataSource: 'https://api.github.com/users/github/repos',
    // Note: GitHub API doesn't include all required fields
    // You'd need a backend wrapper
};
```

### Example 2: JSONPlaceholder (Mock API)

```javascript
const CONFIG = {
    dataSource: 'https://jsonplaceholder.typicode.com/users',
    // Returns user data that can be mapped to team structure
};
```

### Example 3: Custom Backend API

```javascript
const CONFIG = {
    dataSource: 'https://your-domain.com/api/v1/team',
    // Your backend returns data in the exact format needed
    enableCache: true,
    cacheDuration: 3600000,
    maxRetries: 3
};
```

## CORS Considerations

If fetching from a different domain, ensure CORS is enabled:

```javascript
// Server-side (Node.js example):
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
});
```

Or use a CORS proxy:

```javascript
const CONFIG = {
    dataSource: 'https://cors-anywhere.herokuapp.com/https://api.example.com/team'
};
```

## Performance Tips

1. **Use Caching** - Set `enableCache: true` to reduce API calls
2. **Optimize Images** - Compress team member photos (< 200KB)
3. **Use CDN** - Host API on CDN for faster response times
4. **Batch Requests** - Fetch all data in one request instead of multiple
5. **Pagination** - For large teams, implement pagination in your API

## Debugging

Enable console logging to debug fetch issues:

```javascript
// In console
console.log('Data source:', CONFIG.dataSource);
console.log('Cache:', localStorage.getItem('teamData_cache'));
```

Or modify functions to add verbose logging:

```javascript
console.log('Fetching team data from:', CONFIG.dataSource);
console.log('Cached data age:', Date.now() - cacheObject.timestamp);
console.log('Successfully rendered', teamData.length, 'team members');
```

## Testing

### Test with Local File
```bash
python -m http.server 8000
# Open http://localhost:8000
# Should load team-data.json
```

### Test with Mock API
```javascript
// Modify CONFIG temporarily:
dataSource: 'https://jsonplaceholder.typicode.com/users'
```

### Test Cache
1. Load page (data fetched and cached)
2. Open DevTools → Application → LocalStorage
3. Verify `teamData_cache` exists
4. Reload page - should load from cache instantly

## Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| "Failed to load team members" | Network error | Check internet, verify API is online |
| "No team members found" | Empty array from API | Check API response format |
| Images not loading | Wrong image_url paths | Verify paths are correct and accessible |
| Timeout error | API is slow | Increase timeout in `fetchWithTimeout` |
| CORS error | Cross-origin request blocked | Enable CORS on server or use CORS proxy |
| Cache not working | localStorage disabled | Enable localStorage in browser |

