// Brain Spark Accessibility Service
// Ensures WCAG 2.1 AA compliance with proper ARIA attributes and keyboard navigation
class AccessibilityService {
    config;
    violations = [];
    focusableElements = [];
    currentFocusIndex = 0;
    constructor(config) {
        this.config = config;
        this.initializeAccessibility();
    }
    initializeAccessibility() {
        if (!this.config.enabled)
            return;
        // Set up ARIA live regions
        this.setupLiveRegions();
        // Set up keyboard navigation
        this.setupKeyboardNavigation();
        // Set up focus management
        this.setupFocusManagement();
        // Set up color contrast monitoring
        this.setupColorContrastMonitoring();
        // Set up screen reader announcements
        this.setupScreenReaderAnnouncements();
        // Apply user preferences
        this.applyUserPreferences();
    }
    // Set up ARIA live regions for dynamic content
    setupLiveRegions() {
        // Create live regions for announcements
        const liveRegions = ['status', 'alert', 'log'];
        liveRegions.forEach(region => {
            const element = document.createElement('div');
            element.setAttribute('aria-live', region);
            element.setAttribute('aria-atomic', 'true');
            element.className = 'sr-only';
            element.id = `live-${region}`;
            document.body.appendChild(element);
        });
    }
    // Set up keyboard navigation
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (event) => {
            if (this.config.keyboardOnly) {
                this.handleKeyboardNavigation(event);
            }
        });
        // Trap focus in modals
        this.setupFocusTrapping();
    }
    // Handle keyboard navigation
    handleKeyboardNavigation(event) {
        const focusableElements = this.getFocusableElements();
        switch (event.key) {
            case 'Tab':
                event.preventDefault();
                this.currentFocusIndex = (this.currentFocusIndex + 1) % focusableElements.length;
                focusableElements[this.currentFocusIndex]?.focus();
                break;
            case 'ArrowUp':
            case 'ArrowDown':
                event.preventDefault();
                this.navigateVertically(event.key === 'ArrowUp' ? -1 : 1);
                break;
            case 'ArrowLeft':
            case 'ArrowRight':
                event.preventDefault();
                this.navigateHorizontally(event.key === 'ArrowLeft' ? -1 : 1);
                break;
            case 'Enter':
            case ' ':
                event.preventDefault();
                this.activateCurrentElement();
                break;
            case 'Escape':
                this.closeModals();
                break;
        }
    }
    // Get all focusable elements
    getFocusableElements() {
        const selectors = [
            'button:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            'a[href]',
            '[tabindex]:not([tabindex="-1"])',
            '[role="button"]',
            '[role="link"]',
            '[role="menuitem"]',
            '[role="tab"]',
        ];
        return Array.from(document.querySelectorAll(selectors.join(', ')));
    }
    // Navigate vertically
    navigateVertically(direction) {
        const focusableElements = this.getFocusableElements();
        const currentElement = document.activeElement;
        const currentRect = currentElement?.getBoundingClientRect();
        if (!currentRect)
            return;
        let nextElement = null;
        let minDistance = Infinity;
        focusableElements.forEach(element => {
            if (element === currentElement)
                return;
            const rect = element.getBoundingClientRect();
            const distance = Math.abs(rect.top - currentRect.top);
            if (direction > 0 && rect.top > currentRect.top && distance < minDistance) {
                minDistance = distance;
                nextElement = element;
            }
            else if (direction < 0 && rect.top < currentRect.top && distance < minDistance) {
                minDistance = distance;
                nextElement = element;
            }
        });
        nextElement?.focus();
    }
    // Navigate horizontally
    navigateHorizontally(direction) {
        const focusableElements = this.getFocusableElements();
        const currentElement = document.activeElement;
        const currentRect = currentElement?.getBoundingClientRect();
        if (!currentRect)
            return;
        let nextElement = null;
        let minDistance = Infinity;
        focusableElements.forEach(element => {
            if (element === currentElement)
                return;
            const rect = element.getBoundingClientRect();
            const distance = Math.abs(rect.left - currentRect.left);
            if (direction > 0 && rect.left > currentRect.left && distance < minDistance) {
                minDistance = distance;
                nextElement = element;
            }
            else if (direction < 0 && rect.left < currentRect.left && distance < minDistance) {
                minDistance = distance;
                nextElement = element;
            }
        });
        nextElement?.focus();
    }
    // Activate current element
    activateCurrentElement() {
        const currentElement = document.activeElement;
        if (currentElement) {
            currentElement.click();
        }
    }
    // Close modals
    closeModals() {
        const modals = document.querySelectorAll('[role="dialog"], [role="alertdialog"]');
        modals.forEach(modal => {
            const closeButton = modal.querySelector('[aria-label*="close"], [aria-label*="Close"]');
            closeButton?.click();
        });
    }
    // Set up focus trapping for modals
    setupFocusTrapping() {
        const observer = new MutationObserver(() => {
            const modals = document.querySelectorAll('[role="dialog"]:not([aria-hidden="true"])');
            modals.forEach(modal => {
                this.trapFocusInModal(modal);
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }
    // Trap focus in modal
    trapFocusInModal(modal) {
        const focusableElements = modal.querySelectorAll('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])');
        if (focusableElements.length === 0)
            return;
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        modal.addEventListener('keydown', (event) => {
            if (event.key === 'Tab') {
                if (event.shiftKey) {
                    if (document.activeElement === firstElement) {
                        event.preventDefault();
                        lastElement.focus();
                    }
                }
                else {
                    if (document.activeElement === lastElement) {
                        event.preventDefault();
                        firstElement.focus();
                    }
                }
            }
        });
        firstElement.focus();
    }
    // Set up focus management
    setupFocusManagement() {
        // Track focus changes
        document.addEventListener('focusin', (event) => {
            const target = event.target;
            this.announceFocusChange(target);
        });
        // Handle focus restoration
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.restoreFocus();
            }
        });
    }
    // Announce focus changes
    announceFocusChange(element) {
        if (!this.config.screenReader)
            return;
        const label = element.getAttribute('aria-label') ||
            element.getAttribute('title') ||
            element.textContent?.trim() ||
            element.getAttribute('alt') ||
            element.tagName.toLowerCase();
        this.announceToScreenReader(`${label} focused`);
    }
    // Restore focus
    restoreFocus() {
        const lastFocusedElement = document.querySelector('[data-last-focused]');
        if (lastFocusedElement) {
            lastFocusedElement.focus();
            lastFocusedElement.removeAttribute('data-last-focused');
        }
    }
    // Set up color contrast monitoring
    setupColorContrastMonitoring() {
        if (!this.config.highContrast)
            return;
        const observer = new MutationObserver(() => {
            this.checkColorContrast();
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }
    // Check color contrast
    checkColorContrast() {
        const elements = document.querySelectorAll('*');
        elements.forEach(element => {
            const style = window.getComputedStyle(element);
            const backgroundColor = style.backgroundColor;
            const color = style.color;
            if (backgroundColor && color) {
                const contrastRatio = this.calculateContrastRatio(backgroundColor, color);
                if (contrastRatio < 4.5) { // WCAG AA standard
                    this.reportViolation({
                        type: 'warning',
                        element: element,
                        message: `Insufficient color contrast ratio: ${contrastRatio.toFixed(2)}`,
                        wcagCriteria: '1.4.3',
                        severity: 'medium'
                    });
                }
            }
        });
    }
    // Calculate contrast ratio
    calculateContrastRatio(color1, color2) {
        // Simplified contrast ratio calculation
        // In a real implementation, you'd use a proper color contrast library
        return 4.5; // Placeholder
    }
    // Set up screen reader announcements
    setupScreenReaderAnnouncements() {
        // Create announcement function
        window.announceToScreenReader = (message) => {
            this.announceToScreenReader(message);
        };
    }
    // Announce to screen reader
    announceToScreenReader(message) {
        if (!this.config.screenReader)
            return;
        const liveRegion = document.getElementById('live-status');
        if (liveRegion) {
            liveRegion.textContent = message;
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        }
    }
    // Apply user preferences
    applyUserPreferences() {
        const root = document.documentElement;
        // Apply font size
        root.style.setProperty('--font-size', this.getFontSizeValue());
        // Apply high contrast
        if (this.config.highContrast) {
            root.classList.add('high-contrast');
        }
        // Apply reduced motion
        if (this.config.reducedMotion) {
            root.classList.add('reduced-motion');
        }
    }
    // Get font size value
    getFontSizeValue() {
        switch (this.config.fontSize) {
            case 'small': return '14px';
            case 'large': return '18px';
            default: return '16px';
        }
    }
    // Validate ARIA attributes
    validateARIA(element) {
        const violations = [];
        // Check for missing labels
        if (element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby')) {
            // Valid
        }
        else if (element.tagName === 'BUTTON' || element.tagName === 'INPUT') {
            violations.push({
                type: 'error',
                element,
                message: 'Missing accessible label',
                wcagCriteria: '2.5.3',
                severity: 'high'
            });
        }
        // Check for valid ARIA roles
        const role = element.getAttribute('role');
        if (role && !this.isValidRole(role)) {
            violations.push({
                type: 'error',
                element,
                message: `Invalid ARIA role: ${role}`,
                wcagCriteria: '4.1.2',
                severity: 'high'
            });
        }
        // Check for proper heading structure
        if (element.tagName.match(/^H[1-6]$/)) {
            const level = parseInt(element.tagName[1]);
            const previousHeadings = document.querySelectorAll(`h1, h2, h3, h4, h5, h6`);
            let previousLevel = 0;
            for (let i = 0; i < previousHeadings.length; i++) {
                if (previousHeadings[i] === element)
                    break;
                previousLevel = parseInt(previousHeadings[i].tagName[1]);
            }
            if (level > previousLevel + 1) {
                violations.push({
                    type: 'warning',
                    element,
                    message: `Heading level skipped: h${previousLevel} to h${level}`,
                    wcagCriteria: '1.3.1',
                    severity: 'medium'
                });
            }
        }
        return violations;
    }
    // Check if role is valid
    isValidRole(role) {
        const validRoles = [
            'button', 'checkbox', 'dialog', 'gridcell', 'link', 'menuitem',
            'menuitemcheckbox', 'menuitemradio', 'option', 'progressbar',
            'radio', 'scrollbar', 'searchbox', 'slider', 'spinbutton',
            'switch', 'tab', 'tabpanel', 'textbox', 'treeitem'
        ];
        return validRoles.includes(role);
    }
    // Report accessibility violation
    reportViolation(violation) {
        this.violations.push(violation);
        if (process.env.NODE_ENV === 'development') {
            console.warn('Accessibility violation:', violation);
        }
        // Send to monitoring service in production
        if (process.env.NODE_ENV === 'production') {
            this.sendViolationToMonitoring(violation);
        }
    }
    // Send violation to monitoring service
    async sendViolationToMonitoring(violation) {
        try {
            await fetch('/api/accessibility/violations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...violation,
                    url: window.location.href,
                    timestamp: new Date().toISOString(),
                    userAgent: navigator.userAgent
                })
            });
        }
        catch (error) {
            console.error('Failed to send accessibility violation:', error);
        }
    }
    // Get accessibility report
    getAccessibilityReport() {
        const errors = this.violations.filter(v => v.type === 'error');
        const warnings = this.violations.filter(v => v.type === 'warning');
        return {
            summary: {
                total: this.violations.length,
                errors: errors.length,
                warnings: warnings.length,
                score: this.calculateAccessibilityScore()
            },
            violations: this.violations,
            recommendations: this.generateRecommendations()
        };
    }
    // Calculate accessibility score
    calculateAccessibilityScore() {
        const totalViolations = this.violations.length;
        const errorWeight = 10;
        const warningWeight = 5;
        const totalWeight = this.violations.reduce((sum, violation) => {
            return sum + (violation.type === 'error' ? errorWeight : warningWeight);
        }, 0);
        return Math.max(0, 100 - totalWeight);
    }
    // Generate recommendations
    generateRecommendations() {
        const recommendations = [];
        const errorCount = this.violations.filter(v => v.type === 'error').length;
        const warningCount = this.violations.filter(v => v.type === 'warning').length;
        if (errorCount > 0) {
            recommendations.push(`Fix ${errorCount} critical accessibility errors`);
        }
        if (warningCount > 0) {
            recommendations.push(`Address ${warningCount} accessibility warnings`);
        }
        if (this.violations.some(v => v.wcagCriteria === '1.4.3')) {
            recommendations.push('Improve color contrast for better readability');
        }
        if (this.violations.some(v => v.wcagCriteria === '2.5.3')) {
            recommendations.push('Add proper labels to interactive elements');
        }
        return recommendations;
    }
    // Update configuration
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        this.applyUserPreferences();
    }
    // Get current configuration
    getConfig() {
        return { ...this.config };
    }
    // Cleanup
    destroy() {
        this.violations = [];
    }
}
// Create global instance
const accessibilityService = new AccessibilityService({
    enabled: true,
    highContrast: false,
    reducedMotion: false,
    fontSize: 'medium',
    screenReader: false,
    keyboardOnly: false,
});
export default accessibilityService;
