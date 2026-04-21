# Team Member Images

Add your team member profile photos in this directory.

## Image Guidelines

- **Filename Convention:** Use lowercase names matching your team-data.json entries (e.g., `sarah.jpg`, `michael.jpg`)
- **Recommended Size:** 400x400px or larger (will be displayed at 250x250px on cards)
- **Format:** JPG, PNG, or WebP
- **Aspect Ratio:** Square (1:1) for best results
- **File Size:** 50-200KB for optimal loading

## Example Structure

```
images/
├── sarah.jpg
├── michael.jpg
├── emily.jpg
├── david.jpg
├── jessica.jpg
└── alex.jpg
```

## Update team-data.json

Reference images in your `team-data.json`:

```json
{
  "id": 1,
  "name": "Sarah Johnson",
  "role": "Frontend Developer",
  "image_url": "images/sarah.jpg",
  ...
}
```

## Fallback Behavior

If an image fails to load or is not found, the card will display the team member's first initial instead.

### Using External URLs

You can also reference images from external sources:

```json
{
  "image_url": "https://example.com/path/to/image.jpg"
}
```

Make sure the external server allows CORS requests.
