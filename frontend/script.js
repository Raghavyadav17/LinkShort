class URLShortener {
    constructor() {
        this.urls = [];
        this.analytics = {
            totalClicks: 0,
            uniqueClicks: 0,
            countries: [
                { name: 'USA', clicks: 0 },
                { name: 'India', clicks: 0 },
                { name: 'Canada', clicks: 0 },
                { name: 'UK', clicks: 0 }
            ],
            browsers: [
                { name: 'Chrome', clicks: 0 },
                { name: 'Safari', clicks: 0 },
                { name: 'Firefox', clicks: 0 },
                { name: 'Edge', clicks: 0 }
            ]
        };

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadMockData();
        this.updateAnalytics();
        this.setMinDate();
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Form submission
        document.getElementById('shortenForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
    }

    setMinDate() {
        const dateInput = document.getElementById('expiresAt');
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    switchTab(tabName) {
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        // Log the switch
        this.addLog('info', `Switched to ${tabName.toUpperCase()} module`);

        if (tabName === 'analytics') {
            this.updateAnalytics();
        }
    }

    async handleSubmit() {
        const originalUrl = document.getElementById('originalUrl').value;
        const customAlias = document.getElementById('customAlias').value;
        const expiresAt = document.getElementById('expiresAt').value;

        if (!originalUrl) {
            this.addLog('error', 'URL is required');
            return;
        }

        this.setLoading(true);
        this.addLog('info', `Shortening: ${originalUrl}`);

        try {
            // Simulate API delay
            await this.delay(1000);

            const shortCode = customAlias || this.generateCode();
            const newUrl = {
                id: Date.now(),
                originalUrl,
                shortCode,
                customAlias,
                shortUrl: `https://sh.rt/${shortCode}`,
                clicks: 0,
                createdAt: new Date().toLocaleDateString(),
                expiresAt: expiresAt || null
            };

            this.urls.unshift(newUrl);
            this.addLog('success', `Created: sh.rt/${shortCode}`);

            // Clear form
            document.getElementById('shortenForm').reset();

            // Update UI
            this.renderUrls();
            this.updateAnalytics();

        } catch (error) {
            this.addLog('error', 'Failed to create short URL');
        } finally {
            this.setLoading(false);
        }
    }

    generateCode() {
        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }

    setLoading(loading) {
        const btn = document.getElementById('submitBtn');
        if (loading) {
            btn.innerHTML = '<div class="loading"></div> Processing...';
            btn.disabled = true;
        } else {
            btn.innerHTML = '<span>Shorten URL</span>';
            btn.disabled = false;
        }
    }

    renderUrls() {
        const container = document.getElementById('urlList');

        if (this.urls.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <p>No URLs created yet</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.urls.map(url => `
            <div class="url-item">
                <div class="url-header">
                    <span class="short-code">${url.shortCode}</span>
                    ${url.customAlias ? '<span style="font-size:0.8rem;color:var(--blue);">CUSTOM</span>' : ''}
                </div>
                <div class="url-original">${url.originalUrl}</div>
                <div class="url-stats">
                    <span>👁 ${url.clicks} clicks</span>
                    <span>📅 ${url.createdAt}</span>
                    ${url.expiresAt ? `<span>⏰ Expires: ${url.expiresAt}</span>` : ''}
                </div>
                <div class="url-actions">
                    <button class="btn small secondary" onclick="app.copyUrl('${url.shortUrl}')">Copy</button>
                    <button class="btn small secondary" onclick="app.viewStats('${url.shortCode}')">Stats</button>
                    <button class="btn small danger" onclick="app.deleteUrl(${url.id})">Delete</button>
                </div>
            </div>
        `).join('');
    }

    async copyUrl(url) {
        try {
            await navigator.clipboard.writeText(url);
            this.addLog('success', 'Copied to clipboard');
        } catch (err) {
            this.addLog('error', 'Failed to copy');
        }
    }

    viewStats(shortCode) {
        this.switchTab('analytics');
        this.addLog('info', `Viewing stats for: ${shortCode}`);
    }

    deleteUrl(id) {
        const url = this.urls.find(u => u.id === id);
        if (url) {
            this.urls = this.urls.filter(u => u.id !== id);
            this.addLog('warning', `Deleted: ${url.shortCode}`);
            this.renderUrls();
            this.updateAnalytics();
        }
    }

    updateAnalytics() {
        // Calculate totals
        const totalClicks = this.urls.reduce((sum, url) => sum + url.clicks, 0);
        const uniqueClicks = Math.floor(totalClicks * 0.8); // Mock unique calculation

        // Update display
        document.getElementById('totalClicks').textContent = totalClicks.toLocaleString();
        document.getElementById('uniqueClicks').textContent = uniqueClicks.toLocaleString();
        document.getElementById('totalUrls').textContent = this.urls.length;

        // Update country stats
        this.renderStats('countryStats', this.analytics.countries, totalClicks);
        this.renderStats('browserStats', this.analytics.browsers, totalClicks);
    }

    renderStats(containerId, data, total) {
        const container = document.getElementById(containerId);
        container.innerHTML = data.map(item => {
            const percentage = total > 0 ? (item.clicks / total) * 100 : 0;
            return `
                <div class="stat-row">
                    <span>${item.name}</span>
                    <span>${item.clicks}</span>
                </div>
                <div class="stat-bar">
                    <div class="stat-fill" style="width: ${percentage}%"></div>
                </div>
            `;
        }).join('');
    }

    addLog(type, message) {
        const terminal = document.getElementById('terminalBody');
        const time = new Date().toLocaleTimeString();

        const logLine = document.createElement('div');
        logLine.className = 'log-line';
        logLine.innerHTML = `
            <span class="time">[${time}]</span>
            <span class="type ${type}">${type.toUpperCase()}</span>
            <span class="message">${message}</span>
        `;

        terminal.appendChild(logLine);
        terminal.scrollTop = terminal.scrollHeight;

        // Keep only last 50 logs
        while (terminal.children.length > 50) {
            terminal.removeChild(terminal.firstChild);
        }
    }

    loadMockData() {
        // Load some mock URLs for demo
        this.urls = [
            {
                id: 1,
                originalUrl: 'https://github.com/user/awesome-project',
                shortCode: 'gh-proj',
                customAlias: 'gh-proj',
                shortUrl: 'https://sh.rt/gh-proj',
                clicks: 42,
                createdAt: '2024-08-20',
                expiresAt: null
            },
            {
                id: 2,
                originalUrl: 'https://docs.google.com/document/d/abc123/edit',
                shortCode: 'doc123',
                customAlias: '',
                shortUrl: 'https://sh.rt/doc123',
                clicks: 18,
                createdAt: '2024-08-18',
                expiresAt: '2024-12-31'
            }
        ];

        // Mock analytics data
        this.analytics.countries = [
            { name: 'USA', clicks: 35 },
            { name: 'India', clicks: 15 },
            { name: 'Canada', clicks: 8 },
            { name: 'UK', clicks: 2 }
        ];

        this.analytics.browsers = [
            { name: 'Chrome', clicks: 40 },
            { name: 'Safari', clicks: 12 },
            { name: 'Firefox', clicks: 6 },
            { name: 'Edge', clicks: 2 }
        ];

        this.renderUrls();
        this.addLog('success', 'Mock data loaded');
        this.addLog('info', 'System ready');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the app
const app = new URLShortener();

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'l') {
        e.preventDefault();
        document.getElementById('terminalBody').innerHTML = '';
        app.addLog('info', 'Terminal cleared');
    }
});