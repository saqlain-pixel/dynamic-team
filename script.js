// ============================================
// LAZY LOADING CONFIGURATION
// ============================================
const LAZY_LOAD_CONFIG = {
    // IntersectionObserver options
    rootMargin: '50px', // Start loading 50px before the image enters viewport
    threshold: 0.01,    // Trigger when 1% of image is visible
};

// Single reusable IntersectionObserver instance for all images
let imageObserver = null;

/**
 * Initialize the global IntersectionObserver for lazy loading
 */
function initializeLazyLoadObserver() {
    if (imageObserver) return; // Already initialized
    
    imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                loadImage(entry.target);
            }
        });
    }, LAZY_LOAD_CONFIG);
}

/**
 * Load an image and handle the blur-up effect
 * @param {HTMLElement} imgElement - The image element to load
 */
function loadImage(imgElement) {
    const src = imgElement.dataset.src;
    if (!src) return;
    
    // Create a new image to preload
    const img = new Image();
    
    img.onload = () => {
        imgElement.src = src;
        imgElement.classList.add('loaded');
        imgElement.removeAttribute('data-src');
        imageObserver.unobserve(imgElement);
    };
    
    img.onerror = () => {
        imgElement.classList.add('load-error');
        showImageFallback(imgElement);
        imageObserver.unobserve(imgElement);
    };
    
    // Start loading
    imgElement.classList.add('loading');
    img.src = src;
}

/**
 * Show fallback when image fails to load
 * @param {HTMLElement} imgElement - The image element that failed
 */
function showImageFallback(imgElement) {
    const nameInitial = imgElement.dataset.name || '?';
    const fallback = document.createElement('div');
    fallback.className = 'image-fallback';
    fallback.textContent = nameInitial.charAt(0).toUpperCase();
    
    const parent = imgElement.parentElement;
    parent.appendChild(fallback);
}

// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    // Data source: can be a JSON file path or API endpoint
    // Option 1: Local JSON file (no server required)
    dataSource: 'team-data.json',
    
    // Option 2: Node.js API backend (requires running: npm install && npm start)
    // dataSource: 'http://localhost:3000/api/team',
    
    // Option 3: Remote API
    // dataSource: 'https://api.example.com/team',
    
    // Cache settings
    enableCache: true,
    cacheKey: 'teamData_cache',
    cacheDuration: 3600000, // 1 hour in milliseconds
    
    // Retry settings
    maxRetries: 3,
    retryDelay: 1000, // milliseconds
};

// ============================================
// DOM Elements
// ============================================
const teamGrid = document.getElementById('teamGrid');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');

// ============================================
// FETCH TEAM DATA - Main function
// ============================================
/**
 * Fetches team data from JSON file or API endpoint
 * Includes retry logic, caching, and error handling
 */
async function fetchTeamData(retryCount = 0) {
    try {
        // Show loading state
        showLoading();

        // Check cache first
        const cachedData = getCachedData();
        if (cachedData) {
            console.log('Loading team data from cache');
            hideLoading();
            renderTeamMembers(cachedData);
            return;
        }

        console.log(`Fetching team data from: ${CONFIG.dataSource}`);

        // Fetch data with timeout
        let teamData = await fetchWithTimeout(CONFIG.dataSource, 10000);

        // Handle API response format (extract data array from API response)
        if (teamData.success !== undefined && teamData.data) {
            teamData = teamData.data;
        }

        // Validate data structure
        validateTeamData(teamData);

        // Cache the data
        if (CONFIG.enableCache) {
            cacheData(teamData);
        }

        // Hide loading and render
        hideLoading();
        renderTeamMembers(teamData);

    } catch (error) {
        console.error('Error fetching team data:', error);

        // Retry logic
        if (retryCount < CONFIG.maxRetries) {
            console.log(`Retrying... Attempt ${retryCount + 1} of ${CONFIG.maxRetries}`);
            await delay(CONFIG.retryDelay);
            return fetchTeamData(retryCount + 1);
        }

        // Show error after all retries exhausted
        hideLoading();
        showError(error.message);
    }
}

// ============================================
// FETCH WITH TIMEOUT - Prevents hanging requests
// ============================================
/**
 * Fetch with timeout protection
 * @param {string} url - The URL to fetch
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise} Response data
 */
async function fetchWithTimeout(url, timeout = 10000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return data;

    } catch (error) {
        // Fallback for file:// protocol
        if (error.message.includes('Failed to fetch') && window.location.protocol === 'file:') {
            console.warn('Fetch blocked by browser security (file:// protocol). Use Live Server or a web server.');
            throw new Error('Please use Live Server or a local web server to run this page. Open with "Live Server" extension in VS Code.');
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

// ============================================
// DATA VALIDATION
// ============================================
/**
 * Validates the team data structure
 * @param {Array} teamData - The team data to validate
 */
function validateTeamData(teamData) {
    if (!Array.isArray(teamData)) {
        throw new Error('Team data must be an array');
    }

    if (teamData.length === 0) {
        throw new Error('No team members found in data source');
    }

    // Validate each member has required fields
    teamData.forEach((member, index) => {
        const requiredFields = ['id', 'name', 'role', 'bio', 'image_url'];
        requiredFields.forEach(field => {
            if (!(field in member)) {
                throw new Error(`Member ${index + 1} missing required field: ${field}`);
            }
        });
    });

    return true;
}

// ============================================
// CACHING FUNCTIONS
// ============================================
/**
 * Cache team data in localStorage
 * @param {Array} data - The data to cache
 */
function cacheData(data) {
    try {
        const cacheObject = {
            data: data,
            timestamp: Date.now()
        };
        localStorage.setItem(CONFIG.cacheKey, JSON.stringify(cacheObject));
        console.log('Team data cached successfully');
    } catch (error) {
        console.warn('Failed to cache data:', error);
    }
}

/**
 * Retrieve cached team data if valid
 * @returns {Array|null} Cached data or null if expired/not found
 */
function getCachedData() {
    try {
        const cached = localStorage.getItem(CONFIG.cacheKey);
        if (!cached) return null;

        const cacheObject = JSON.parse(cached);
        const age = Date.now() - cacheObject.timestamp;

        if (age > CONFIG.cacheDuration) {
            localStorage.removeItem(CONFIG.cacheKey);
            return null;
        }

        return cacheObject.data;
    } catch (error) {
        console.warn('Failed to retrieve cached data:', error);
        return null;
    }
}

/**
 * Clear cached team data
 */
function clearCache() {
    try {
        localStorage.removeItem(CONFIG.cacheKey);
        console.log('Cache cleared');
    } catch (error) {
        console.warn('Failed to clear cache:', error);
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
/**
 * Delay execution (used for retry logic)
 * @param {number} ms - Milliseconds to delay
 */
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Show loading state
 */
function showLoading() {
    loadingDiv.style.display = 'flex';
    errorDiv.style.display = 'none';
    teamGrid.innerHTML = '';
}

/**
 * Hide loading state
 */
function hideLoading() {
    loadingDiv.style.display = 'none';
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    errorDiv.textContent = message || 'Failed to load team members. Please try again later.';
    errorDiv.style.display = 'block';
}

// ============================================
// RENDER TEAM MEMBERS
// ============================================
/**
 * Render all team members as cards
 * @param {Array} teamData - Array of team member objects
 */
function renderTeamMembers(teamData) {
    // Validate data
    if (!Array.isArray(teamData) || teamData.length === 0) {
        showError('No team members found.');
        return;
    }

    // Initialize lazy loading observer
    initializeLazyLoadObserver();

    // Store team data globally for filtering
    globalTeamData = teamData;

    // Show filters container
    document.getElementById('filtersContainer').style.display = 'block';

    // Render role filter badges
    renderRoleFilters(teamData);

    // Clear grid and render team
    teamGrid.innerHTML = '';
    teamData.forEach((member, index) => {
        const card = createTeamCard(member);
        card.style.animationDelay = `${index * 0.1}s`;
        teamGrid.appendChild(card);
    });

    // Show team stats
    document.getElementById('teamStats').style.display = 'block';
    document.getElementById('memberCount').textContent = teamData.length;

    console.log(`Successfully rendered ${teamData.length} team members`);
}

// ============================================
// CREATE TEAM CARD - Dynamic DOM creation
// ============================================
/**
 * Create an individual team member card element
 * @param {Object} member - Team member data object
 * @returns {HTMLElement} The team card element
 */
function createTeamCard(member) {
    const card = document.createElement('div');
    card.className = 'team-card';
    card.style.cursor = 'pointer';
    card.title = 'Click to view full profile';

    // ===== IMAGE SECTION =====
    const imageDiv = document.createElement('div');
    imageDiv.className = 'team-card-image';
    
    if (member.image_url) {
        const img = document.createElement('img');
        img.alt = member.name;
        img.className = 'team-card-img';
        img.dataset.src = member.image_url; // Store actual URL
        img.dataset.name = member.name;     // Store name for fallback
        
        // Observe for lazy loading
        imageObserver?.observe(img);
        
        imageDiv.appendChild(img);
    } else {
        // No image URL provided - show initials fallback
        const fallback = document.createElement('div');
        fallback.className = 'image-fallback';
        fallback.textContent = member.name.charAt(0).toUpperCase();
        imageDiv.appendChild(fallback);
    }

    // ===== CONTENT SECTION =====
    const contentDiv = document.createElement('div');
    contentDiv.className = 'team-card-content';

    // Name
    const name = document.createElement('h3');
    name.className = 'team-card-name';
    name.textContent = member.name;

    // Role
    const role = document.createElement('p');
    role.className = 'team-card-role';
    role.textContent = member.role;

    // Bio
    const bio = document.createElement('p');
    bio.className = 'team-card-bio';
    bio.textContent = member.bio;

    // ===== CONTACT LINKS SECTION =====
    const contactDiv = document.createElement('div');
    contactDiv.className = 'team-card-contact';

    // GitHub Link
    if (member.social_links?.github) {
        const githubBadge = document.createElement('a');
        githubBadge.className = 'contact-badge';
        githubBadge.href = member.social_links.github;
        githubBadge.target = '_blank';
        githubBadge.rel = 'noopener noreferrer';
        githubBadge.textContent = '🐙 GitHub';
        githubBadge.title = 'GitHub Profile';
        contactDiv.appendChild(githubBadge);
    }

    // LinkedIn Link
    if (member.social_links?.linkedin) {
        const linkedinBadge = document.createElement('a');
        linkedinBadge.className = 'contact-badge';
        linkedinBadge.href = member.social_links.linkedin;
        linkedinBadge.target = '_blank';
        linkedinBadge.rel = 'noopener noreferrer';
        linkedinBadge.textContent = '💼 LinkedIn';
        linkedinBadge.title = 'LinkedIn Profile';
        contactDiv.appendChild(linkedinBadge);
    }

    // Email Link
    if (member.email) {
        const emailBadge = document.createElement('a');
        emailBadge.className = 'contact-badge';
        emailBadge.href = `mailto:${member.email}`;
        emailBadge.textContent = '📧 Email';
        emailBadge.title = member.email;
        contactDiv.appendChild(emailBadge);
    }

    // Phone Link (optional)
    if (member.phone) {
        const phoneBadge = document.createElement('a');
        phoneBadge.className = 'contact-badge';
        phoneBadge.href = `tel:${member.phone}`;
        phoneBadge.textContent = '📱 Phone';
        phoneBadge.title = member.phone;
        contactDiv.appendChild(phoneBadge);
    }

    // ===== ASSEMBLE CARD =====
    contentDiv.appendChild(name);
    contentDiv.appendChild(role);
    contentDiv.appendChild(bio);
    contentDiv.appendChild(contactDiv);

    card.appendChild(imageDiv);
    card.appendChild(contentDiv);

    // Add click event to open modal
    card.addEventListener('click', () => {
        openProfileModal(member);
    });

    return card;
}

// ============================================
// MODAL - Profile Popup
// ============================================
/**
 * Open profile modal for a team member
 * @param {Object} member - Team member object
 */
function openProfileModal(member) {
    const modal = document.getElementById('profileModal');
    
    // Set basic info
    document.getElementById('modalName').textContent = member.name;
    document.getElementById('modalRole').textContent = member.role;
    document.getElementById('modalBio').textContent = member.bio;

    // Set image
    const modalImage = document.getElementById('modalImage');
    const modalImageFallback = document.getElementById('modalImageFallback');
    
    if (member.image_url) {
        modalImage.dataset.src = member.image_url;
        modalImage.dataset.name = member.name;
        modalImage.src = ''; // Clear src initially
        modalImage.classList.remove('loaded', 'load-error');
        
        // Load image immediately for modal (since it's visible now)
        loadImage(modalImage);
        
        modalImage.style.display = 'block';
        modalImageFallback.style.display = 'none';
    } else {
        modalImage.style.display = 'none';
        modalImageFallback.style.display = 'flex';
        modalImageFallback.textContent = member.name.charAt(0).toUpperCase();
    }

    // Set contact info
    const contactDiv = document.getElementById('modalContact');
    contactDiv.innerHTML = '';
    
    if (member.email) {
        const emailLink = document.createElement('a');
        emailLink.className = 'contact-item';
        emailLink.href = `mailto:${member.email}`;
        emailLink.innerHTML = `<span>📧</span><span>${member.email}</span>`;
        contactDiv.appendChild(emailLink);
    }

    if (member.phone) {
        const phoneLink = document.createElement('a');
        phoneLink.className = 'contact-item';
        phoneLink.href = `tel:${member.phone}`;
        phoneLink.innerHTML = `<span>📱</span><span>${member.phone}</span>`;
        contactDiv.appendChild(phoneLink);
    }

    // Set social links
    const socialDiv = document.getElementById('modalSocial');
    socialDiv.innerHTML = '';

    if (member.social_links) {
        if (member.social_links.github) {
            const githubLink = document.createElement('a');
            githubLink.className = 'social-link';
            githubLink.href = member.social_links.github;
            githubLink.target = '_blank';
            githubLink.rel = 'noopener noreferrer';
            githubLink.title = 'GitHub';
            githubLink.textContent = '🐙';
            socialDiv.appendChild(githubLink);
        }

        if (member.social_links.linkedin) {
            const linkedinLink = document.createElement('a');
            linkedinLink.className = 'social-link';
            linkedinLink.href = member.social_links.linkedin;
            linkedinLink.target = '_blank';
            linkedinLink.rel = 'noopener noreferrer';
            linkedinLink.title = 'LinkedIn';
            linkedinLink.textContent = '💼';
            socialDiv.appendChild(linkedinLink);
        }

        if (member.social_links.twitter) {
            const twitterLink = document.createElement('a');
            twitterLink.className = 'social-link';
            twitterLink.href = member.social_links.twitter;
            twitterLink.target = '_blank';
            twitterLink.rel = 'noopener noreferrer';
            twitterLink.title = 'Twitter';
            twitterLink.textContent = '𝕏';
            socialDiv.appendChild(twitterLink);
        }

        if (member.social_links.portfolio) {
            const portfolioLink = document.createElement('a');
            portfolioLink.className = 'social-link';
            portfolioLink.href = member.social_links.portfolio;
            portfolioLink.target = '_blank';
            portfolioLink.rel = 'noopener noreferrer';
            portfolioLink.title = 'Portfolio';
            portfolioLink.textContent = '🔗';
            socialDiv.appendChild(portfolioLink);
        }
    }

    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * Close profile modal
 */
function closeProfileModal() {
    const modal = document.getElementById('profileModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// ============================================
// FILTERING & SEARCH
// ============================================

// Global state for filtering
let globalTeamData = [];
let selectedRoleFilter = null;
let searchTerm = '';

/**
 * Get unique roles from team data
 * @param {Array} teamData - Array of team member objects
 * @returns {Array} Array of unique roles
 */
function getUniqueRoles(teamData) {
    const roles = [...new Set(teamData.map(member => member.role))];
    return roles.sort();
}

/**
 * Render role filter badges
 * @param {Array} teamData - Array of team member objects
 */
function renderRoleFilters(teamData) {
    const roleFiltersDiv = document.getElementById('roleFilters');
    roleFiltersDiv.innerHTML = '';

    const uniqueRoles = getUniqueRoles(teamData);

    uniqueRoles.forEach(role => {
        const badge = document.createElement('button');
        badge.className = 'role-badge';
        badge.textContent = role;
        badge.setAttribute('data-role', role);

        // Add click event
        badge.addEventListener('click', () => {
            // Toggle role selection
            if (selectedRoleFilter === role) {
                selectedRoleFilter = null;
                badge.classList.remove('active');
            } else {
                // Remove active class from previous
                document.querySelectorAll('.role-badge').forEach(b => b.classList.remove('active'));
                selectedRoleFilter = role;
                badge.classList.add('active');
            }

            // Apply filters
            applyFilters();
        });

        roleFiltersDiv.appendChild(badge);
    });
}

/**
 * Filter team members based on search and role
 * @param {Array} teamData - Original team data
 * @returns {Array} Filtered team data
 */
function filterTeamMembers(teamData) {
    let filtered = teamData;

    // Apply search filter
    if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(member =>
            member.name.toLowerCase().includes(term) ||
            member.role.toLowerCase().includes(term) ||
            member.bio.toLowerCase().includes(term)
        );
    }

    // Apply role filter
    if (selectedRoleFilter) {
        filtered = filtered.filter(member => member.role === selectedRoleFilter);
    }

    return filtered;
}

/**
 * Apply all filters and re-render team
 */
function applyFilters() {
    const filtered = filterTeamMembers(globalTeamData);
    renderFilteredTeamMembers(filtered);
}

/**
 * Render filtered team members
 * @param {Array} teamData - Filtered team data
 */
function renderFilteredTeamMembers(teamData) {
    if (teamData.length === 0) {
        teamGrid.innerHTML = '<div class="no-results">No team members match your filters.</div>';
        document.getElementById('memberCount').textContent = '0';
        return;
    }

    teamGrid.innerHTML = '';
    teamData.forEach((member, index) => {
        const card = createTeamCard(member);
        card.style.animationDelay = `${index * 0.1}s`;
        teamGrid.appendChild(card);
    });

    document.getElementById('memberCount').textContent = teamData.length;
}

/**
 * Clear all filters
 */
function clearAllFilters() {
    selectedRoleFilter = null;
    searchTerm = '';

    // Reset UI
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.role-badge').forEach(badge => badge.classList.remove('active'));

    // Re-render all team members
    renderFilteredTeamMembers(globalTeamData);
}

// ============================================
// PAGE INITIALIZATION
// ============================================
/**
 * Initialize the team page when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('Team Page initialized');
    console.log('Data source:', CONFIG.dataSource);
    console.log('Cache enabled:', CONFIG.enableCache);
    
    // Fetch team data
    fetchTeamData();

    // ===== FILTER EVENT LISTENERS =====
    const searchInput = document.getElementById('searchInput');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');
    const refreshBtn = document.getElementById('refreshBtn');

    // Search input
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        applyFilters();
    });

    // Clear filters button
    clearFiltersBtn.addEventListener('click', clearAllFilters);

    // Refresh button
    refreshBtn.addEventListener('click', () => {
        clearAllFilters();
        refreshTeamData();
    });

    // ===== MODAL EVENT LISTENERS =====
    const modal = document.getElementById('profileModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');

    // Close button
    modalCloseBtn.addEventListener('click', closeProfileModal);

    // Click outside modal (on backdrop) to close
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeProfileModal();
        }
    });

    // ESC key to close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeProfileModal();
        }
    });
});

// ============================================
// PUBLIC API - Utility functions for external use
// ============================================

/**
 * Refresh team data manually
 * Clears cache and fetches fresh data
 */
function refreshTeamData() {
    console.log('Refreshing team data...');
    clearCache();
    fetchTeamData();
}

/**
 * Change data source and reload
 * @param {string} newDataSource - New JSON file path or API endpoint
 */
function changeDataSource(newDataSource) {
    CONFIG.dataSource = newDataSource;
    console.log('Data source changed to:', newDataSource);
    refreshTeamData();
}

// ============================================
// ERROR LOGGING - For debugging
// ============================================
// Uncomment console logs in the functions above for debugging
// Or set DEBUG flag:
const DEBUG = false; // Set to true for verbose logging
