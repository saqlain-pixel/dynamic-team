# Dynamic Team Page

A modern, responsive team page that dynamically fetches and displays team member information from a JSON file.

## Features

✨ **Dynamic Content Loading** - Team members fetched from `team-data.json` (no hardcoding)
🖼️ **Image Support** - Display team member photos with automatic fallback to initials
🔗 **Social Media Links** - GitHub, LinkedIn, and email integration
📱 **Responsive Layout** - Works seamlessly on desktop, tablet, and mobile devices
⚡ **Smooth Animations** - Fade-in headers, loading spinner, and card animations
🎨 **Modern Design** - Beautiful gradient background with hover effects
🔄 **Loading States** - Spinner animation while data is being fetched
❌ **Error Handling** - Graceful error messages if data fails to load
📸 **Image Fallback** - Shows member initials if image fails to load

## Project Structure

```
dynamic_team_page/
├── index.html          # Main HTML file with page structure
├── styles.css          # CSS styling and responsive design
├── script.js           # JavaScript for fetching and rendering team data
├── team-data.json      # JSON file with team member information
└── README.md           # This file
```

## How to Use

### 1. Basic Setup
Simply open `index.html` in your web browser. The page will automatically fetch team members from `team-data.json`.

```bash
# Using Python's built-in server (recommended)
python -m http.server 8000

# Or using Node.js
npx http-server
```

Then navigate to `http://localhost:8000`

## How to Use

### 1. Basic Setup
Simply open `index.html` in your web browser. The page will automatically fetch team members from `team-data.json`.

```bash
# Using Python's built-in server (recommended)
python -m http.server 8000

# Or using Node.js
npx http-server
```

Then navigate to `http://localhost:8000`

### 2. Setting Up Images

Create an `images/` folder in the project root and add team member photos:

```
dynamic_team_page/
├── images/
│   ├── sarah.jpg
│   ├── michael.jpg
│   ├── emily.jpg
│   └── ...
├── index.html
├── team-data.json
└── ...
```

Update `image_url` in `team-data.json` to point to your images:
```json
{
  "id": 1,
  "name": "Sarah Johnson",
  "image_url": "images/sarah.jpg"
}
```

### 3. Customizing Team Data

Edit `team-data.json` with the following structure:

```json
[
  {
    "id": 1,
    "name": "Ali Khan",
    "role": "Frontend Developer",
    "image_url": "images/ali.jpg",
    "bio": "Expert in React and modern JavaScript",
    "email": "ali.khan@company.com",
    "social_links": {
      "github": "https://github.com/alikhan",
      "linkedin": "https://linkedin.com/in/alikhan"
    }
  }
]
```

**Field Reference:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | number | ✅ | Unique identifier for team member |
| `name` | string | ✅ | Full name |
| `role` | string | ✅ | Job title (e.g., "Frontend Developer", "Designer", "Manager") |
| `image_url` | string | ✅ | Path to profile image or external URL |
| `bio` | string | ✅ | Short description (1-2 sentences) |
| `email` | string | ✅ | Email address |
| `social_links` | object | ✅ | Object containing social media links |
| `social_links.github` | string | ⭕ | GitHub profile URL |
| `social_links.linkedin` | string | ⭕ | LinkedIn profile URL |
| `phone` | string | ⭕ | Phone number (optional) |

**Note:** ⭕ = Optional

## File Descriptions

### index.html
Contains the HTML structure:
- Header with title and subtitle
- Loading spinner (shown while fetching data)
- Team grid container (where cards are inserted)
- Error message container
- Links to CSS and JavaScript files

### styles.css
Comprehensive styling including:
- Gradient background
- Responsive grid layout (auto-fill columns)
- Card hover effects
- Animation keyframes
- Mobile-first responsive design
- Contact badge styling

### script.js
JavaScript functionality:
- `fetchTeamData()` - Asynchronously fetches data from JSON file using Fetch API
- `renderTeamMembers()` - Renders all team member cards with staggered animations
- `createTeamCard()` - Dynamically creates individual card elements with:
  - Image with fallback to member initials
  - Name, role, and bio
  - Social links (GitHub, LinkedIn)
  - Email contact button
- Event listeners for DOM content loaded

### team-data.json
JSON array containing team member objects with properties:
- `id` - Unique identifier
- `name` - Team member's full name
- `role` - Job title/position
- `image_url` - Path to profile image
- `bio` - Short description
- `email` - Email address
- `social_links` - Object with GitHub and LinkedIn URLs

## Animations

The page includes several animations:

- **Header Fade In** - Header fades in on page load
- **Loading Spinner** - Continuous rotation while loading
- **Card Slide Up** - Cards slide up with staggered timing
- **Card Hover** - Cards lift up on hover with shadow effect

## Responsive Breakpoints

- **Desktop (1024px+)** - 4+ columns in grid
- **Tablet (768px - 1023px)** - 2-3 columns
- **Mobile (480px - 767px)** - 2 columns
- **Small Mobile (<480px)** - 1 column (full width)

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Modern mobile browsers

## Notes

- **CORS**: When running locally, use a local HTTP server instead of `file://` protocol
- **Performance**: The page is lightweight and loads instantly even with many team members
- **Extensibility**: Easily extend with additional fields like department, location, skills, etc.
- **Icons**: Currently uses emoji avatars - can be replaced with image URLs

## Future Enhancements

- Filter team members by role/department
- Search functionality
- Profile modal/lightbox
- Team member statistics dashboard
- Integration with real API endpoints
- Dark mode toggle
- Social media links

## License

Free to use and modify for personal or commercial projects.
