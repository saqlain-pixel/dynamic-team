// ============================================
// BACKEND API - Node.js Express Server
// ============================================

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Enable CORS for frontend requests
app.use(express.json());
app.use(express.static('.')); // Serve static files (HTML, CSS, JS)

// ============================================
// ROUTES
// ============================================

/**
 * GET /api/team
 * Fetch all team members
 * Optional query parameters:
 *   - search: Filter by name or role
 *   - role: Filter by specific role
 *   - limit: Limit number of results
 */
app.get('/api/team', (req, res) => {
    try {
        // Read team data from JSON file
        const teamData = JSON.parse(
            fs.readFileSync(path.join(__dirname, 'team-data.json'), 'utf8')
        );

        let filteredData = teamData;

        // Filter by search term (name or role)
        if (req.query.search) {
            const searchTerm = req.query.search.toLowerCase();
            filteredData = filteredData.filter(member =>
                member.name.toLowerCase().includes(searchTerm) ||
                member.role.toLowerCase().includes(searchTerm)
            );
        }

        // Filter by role
        if (req.query.role) {
            filteredData = filteredData.filter(member =>
                member.role.toLowerCase() === req.query.role.toLowerCase()
            );
        }

        // Limit results
        const limit = req.query.limit ? parseInt(req.query.limit) : null;
        if (limit) {
            filteredData = filteredData.slice(0, limit);
        }

        res.json({
            success: true,
            count: filteredData.length,
            data: filteredData
        });

    } catch (error) {
        console.error('Error fetching team data:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch team data',
            message: error.message
        });
    }
});

/**
 * GET /api/team/:id
 * Fetch a specific team member by ID
 */
app.get('/api/team/:id', (req, res) => {
    try {
        const teamData = JSON.parse(
            fs.readFileSync(path.join(__dirname, 'team-data.json'), 'utf8')
        );

        const member = teamData.find(m => m.id === parseInt(req.params.id));

        if (!member) {
            return res.status(404).json({
                success: false,
                error: 'Team member not found'
            });
        }

        res.json({
            success: true,
            data: member
        });

    } catch (error) {
        console.error('Error fetching team member:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch team member',
            message: error.message
        });
    }
});

/**
 * GET /api/roles
 * Get unique list of all roles
 */
app.get('/api/roles', (req, res) => {
    try {
        const teamData = JSON.parse(
            fs.readFileSync(path.join(__dirname, 'team-data.json'), 'utf8')
        );

        const roles = [...new Set(teamData.map(member => member.role))].sort();

        res.json({
            success: true,
            count: roles.length,
            data: roles
        });

    } catch (error) {
        console.error('Error fetching roles:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch roles',
            message: error.message
        });
    }
});

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        message: 'API is running'
    });
});

/**
 * Serve frontend (index.html at root)
 */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found',
        path: req.path
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: err.message
    });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║   Team Page API Server                 ║
║   Running on: http://localhost:${PORT}  ║
╚════════════════════════════════════════╝

📋 API Endpoints:
  GET  /api/team           - Get all team members
  GET  /api/team/:id       - Get specific member by ID
  GET  /api/roles          - Get all unique roles
  GET  /api/health         - Health check

🔗 Frontend:
  http://localhost:${PORT}/

📚 Example API calls:
  GET /api/team
  GET /api/team?search=Developer
  GET /api/team?role=Frontend Developer
  GET /api/team/1
  GET /api/roles

⚡ To stop the server, press Ctrl+C
    `);
});
