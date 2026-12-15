// Theme color management - runs in <head> to prevent FOUC
// This file is loaded as a standalone script in <head>, NOT bundled into main.min.js

var textColor, originalAccentColorShade, originalAccentColor, originalBackgroundColor;

function parseHexColor(color) {
    if (!color) return null;
    var hex = color.trim().replace(/^#/, '');
    if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
    return [
        parseInt(hex.substr(0, 2), 16),
        parseInt(hex.substr(2, 2), 16),
        parseInt(hex.substr(4, 2), 16)
    ];
}

function relativeLuminance(rgb) {
    var channels = rgb.map(function (v) {
        var c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(rgb1, rgb2) {
    var l1 = relativeLuminance(rgb1);
    var l2 = relativeLuminance(rgb2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function ensureDarkModeContrast(colorStr, bgColorStr) {
    var fg = parseHexColor(colorStr);
    if (!fg) return colorStr;
    var bg = parseHexColor(bgColorStr) || [0, 0, 0];
    // Preserve Solorium's +60 channel lift on dark backgrounds when it already
    // passes >= 4.5:1, and lighten further if an even darker accent needs it.
    var lifted = [
        Math.min(255, fg[0] + 60),
        Math.min(255, fg[1] + 60),
        Math.min(255, fg[2] + 60)
    ];
    if (contrastRatio(lifted, bg) >= 4.5) {
        return 'rgb(' + lifted[0] + ', ' + lifted[1] + ', ' + lifted[2] + ')';
    }
    var adjusted = lifted.slice();
    for (var step = 0; step <= 20; step++) {
        var t = step / 20;
        var candidate = [
            Math.min(255, Math.round(lifted[0] + (255 - lifted[0]) * t)),
            Math.min(255, Math.round(lifted[1] + (255 - lifted[1]) * t)),
            Math.min(255, Math.round(lifted[2] + (255 - lifted[2]) * t))
        ];
        if (contrastRatio(candidate, bg) >= 4.5) {
            adjusted = candidate;
            break;
        }
        adjusted = candidate;
    }
    return 'rgb(' + adjusted[0] + ', ' + adjusted[1] + ', ' + adjusted[2] + ')';
}

function parseCssRgb(color) {
    if (!color) return null;
    var hex = parseHexColor(color);
    if (hex) return hex;
    var match = color.trim().match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
    if (!match) return null;
    return [parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10)];
}

function getAccessibleButtonTextColor(bgColorStr) {
    var bgRgb = parseCssRgb(bgColorStr);
    if (!bgRgb) return '#ffffff';
    var whiteContrast = contrastRatio([255, 255, 255], bgRgb);
    var darkInkContrast = contrastRatio([21, 23, 26], bgRgb);
    if (darkInkContrast >= 4.5 && darkInkContrast > whiteContrast) {
        return '#15171a';
    }
    if (whiteContrast >= 4.5) {
        return '#ffffff';
    }
    return contrastRatio([0, 0, 0], bgRgb) > whiteContrast ? '#000000' : '#ffffff';
}

function syncThemeMeta(bgValue) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta && bgValue) {
        meta.setAttribute('content', bgValue);
    }
}

// Function to dynamically set text color based on background color
function setTextColorBasedOnBackground() {
    var styles = getComputedStyle(document.documentElement);
    var resolvedBg = styles.getPropertyValue('--background-color').trim();
    var rgb = parseHexColor(resolvedBg) || [254, 254, 250];
    var yiq = ((rgb[0] * 299) + (rgb[1] * 587) + (rgb[2] * 114)) / 1000;

    textColor = (yiq >= 128) ? 'dark' : 'light';

    document.documentElement.classList.remove('has-light-text', 'has-dark-text');
    document.documentElement.classList.add('has-' + textColor + '-text');
    document.documentElement.style.colorScheme = (textColor === 'light') ? 'dark' : 'light';
    syncThemeMeta(resolvedBg);
}

// To prevent theme flashing on load, apply classes and background color before the page paints.
var _prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
var _auto = localStorage.getItem('autoDarkMode');
var _manual = localStorage.getItem('darkMode');

if (_auto === 'true' || _manual === null) {
    if (_prefersDark) {
        document.documentElement.style.setProperty('--background-color', 'var(--dark-mode-background-color)');
    }
} else if (_manual === 'true') {
    document.documentElement.classList.add('is-dark-mode');
    document.documentElement.style.setProperty('--background-color', 'var(--dark-mode-background-color)');
} else {
    document.documentElement.classList.add('is-light-mode');
}

setTextColorBasedOnBackground(); // Initial run to set text color based on initial background color

function initAccentColorTokens() {
    originalAccentColor = getComputedStyle(document.documentElement).getPropertyValue('--ghost-accent-color').trim();
    var rgb = parseCssRgb(originalAccentColor);
    if (rgb) {
        var yiq = ((rgb[0] * 299) + (rgb[1] * 587) + (rgb[2] * 114)) / 1000;
        originalAccentColorShade = (yiq >= 128) ? 'bright' : 'dim';
    }
    setAccentColorBasedOnTextColor();
}

function setAccentColorBasedOnTextColor() {
    var allAtagsSelector = '.gh-content a:not(.toc-link):not(.kg-btn):not(.kg-cta-button):not(.kg-header-card-button):not(.gh-author-name-list > a):not(.kg-header-card-heading > a):not(.gh-article-tag):not(.gh-button-share):not(.gh-author-image):not(.gh-article-date):not(.kg-bookmark-container):not(.kg-file-card-container)';
    var allAtags = document.querySelectorAll(allAtagsSelector);
    var allBlockquotes = document.querySelectorAll('.gh-content blockquote');
    var allInlineCode = document.querySelectorAll(':not(pre) > code');

    var activeAccent;
    if (textColor === 'dark' || originalAccentColorShade === 'bright') {
        activeAccent = originalAccentColor;
    } else {
        var darkBg = getComputedStyle(document.documentElement).getPropertyValue('--dark-mode-background-color').trim();
        activeAccent = ensureDarkModeContrast(originalAccentColor, darkBg);
    }

    var rootStyle = document.documentElement.style;
    rootStyle.setProperty('--accessible-accent-color', activeAccent);
    rootStyle.setProperty('--accent-button-text', getAccessibleButtonTextColor(activeAccent));

    if (allAtags.length > 0) allAtags.forEach(function(a) { a.style.color = activeAccent; });
    if (allBlockquotes.length > 0) allBlockquotes.forEach(function(blockquote) { blockquote.style.borderColor = activeAccent; });
    if (allInlineCode.length > 0) allInlineCode.forEach(function(code) { code.style.color = activeAccent; });
}

function getCurrentThemeMode() {
    var auto = localStorage.getItem('autoDarkMode');
    var manual = localStorage.getItem('darkMode');
    if (auto === 'true' || manual === null) return 'system';
    return manual === 'true' ? 'dark' : 'light';
}

function getThemeAriaLabel(mode) {
    if (mode === 'light') return 'Theme: Light mode. Switch to Dark mode';
    if (mode === 'dark') return 'Theme: Dark mode. Switch to Follow system';
    return 'Theme: Follow system. Switch to Light mode';
}

function updateThemeButtonLabels(mode) {
    var label = getThemeAriaLabel(mode || getCurrentThemeMode());
    document.querySelectorAll('.js-theme-toggle').forEach(function(btn) {
        btn.setAttribute('aria-label', label);
    });
}

function updateThemeIcon(mode) {
    if (mode === 'system') {
        document.documentElement.classList.remove('is-dark-mode', 'is-light-mode');
    } else if (mode === 'light') {
        document.documentElement.classList.remove('is-dark-mode');
        document.documentElement.classList.add('is-light-mode');
    } else if (mode === 'dark') {
        document.documentElement.classList.remove('is-light-mode');
        document.documentElement.classList.add('is-dark-mode');
    }
}

var themeTransitionTimer;
function startThemeTransition() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }
    document.documentElement.classList.add('is-theme-transitioning');
    clearTimeout(themeTransitionTimer);
    themeTransitionTimer = setTimeout(function () {
        document.documentElement.classList.remove('is-theme-transitioning');
    }, 550);
}

function notifyThemeChange(mode) {
    try {
        window.dispatchEvent(new CustomEvent('solo:themechange', {
            detail: { mode: mode, textColor: textColor }
        }));
    } catch (e) {}
}

var tooltipSwapInTimer;
var tooltipTimeout;
var tooltipResetTimer;
function temporarilyShowTooltip(text) {
    var tooltips = document.querySelectorAll('.js-theme-toggle .gh-icon-tooltip');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    clearTimeout(tooltipSwapInTimer);
    clearTimeout(tooltipTimeout);
    clearTimeout(tooltipResetTimer);

    if (reduceMotion) {
        tooltips.forEach(function(tooltip) {
            tooltip.textContent = text;
            tooltip.classList.remove('is-updating');
            tooltip.classList.add('is-visible');
        });
    } else {
        tooltips.forEach(function(tooltip) {
            tooltip.classList.add('is-updating');
            tooltip.classList.add('is-visible');
        });
        tooltipSwapInTimer = setTimeout(function() {
            tooltips.forEach(function(tooltip) {
                tooltip.textContent = text;
                tooltip.classList.remove('is-updating');
            });
        }, 200);
    }

    tooltipTimeout = setTimeout(function() {
        if (reduceMotion) {
            tooltips.forEach(function(tooltip) {
                tooltip.textContent = 'Theme';
                tooltip.classList.remove('is-updating', 'is-visible');
            });
            return;
        }
        tooltips.forEach(function(tooltip) {
            tooltip.classList.add('is-updating');
        });
        tooltipResetTimer = setTimeout(function() {
            tooltips.forEach(function(tooltip) {
                tooltip.textContent = 'Theme';
                tooltip.classList.remove('is-updating', 'is-visible');
            });
        }, 200);
    }, 2000);
}

function applySystemColorTheme(prefersDark) {
    startThemeTransition();
    document.documentElement.style.setProperty(
        '--background-color',
        prefersDark ? 'var(--dark-mode-background-color)' : originalBackgroundColor
    );
    updateThemeIcon('system');
    updateThemeButtonLabels('system');
    setTextColorBasedOnBackground();
    setAccentColorBasedOnTextColor();
    notifyThemeChange('system');
}

// Function to cycle dark mode: System -> Light -> Dark
function changeColorTheme(modeOverride) {
    var auto = localStorage.getItem('autoDarkMode');
    var manual = localStorage.getItem('darkMode');
    var nextMode = modeOverride;
    var tooltipText;
    
    if (!nextMode) {
        if (auto === 'true' || manual === null) {
            nextMode = 'light';
            tooltipText = 'Light mode';
        } else if (manual === 'false') {
            nextMode = 'dark';
            tooltipText = 'Dark mode';
        } else {
            nextMode = 'system';
            tooltipText = 'Follow system';
        }
        temporarilyShowTooltip(tooltipText);
    }

    startThemeTransition();

    if (nextMode === 'system') {
        localStorage.setItem('autoDarkMode', 'true');
        localStorage.removeItem('darkMode');
        var prefers_dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefers_dark) {
            document.documentElement.style.setProperty('--background-color', 'var(--dark-mode-background-color)');
        } else {
            document.documentElement.style.setProperty('--background-color', originalBackgroundColor);
        }
    } else if (nextMode === 'light') {
        localStorage.setItem('autoDarkMode', 'false');
        localStorage.setItem('darkMode', 'false');
        document.documentElement.style.setProperty('--background-color', originalBackgroundColor);
    } else if (nextMode === 'dark') {
        localStorage.setItem('autoDarkMode', 'false');
        localStorage.setItem('darkMode', 'true');
        document.documentElement.style.setProperty('--background-color', 'var(--dark-mode-background-color)');
    }
    
    updateThemeIcon(nextMode);
    updateThemeButtonLabels(nextMode);
    setTextColorBasedOnBackground();
    setAccentColorBasedOnTextColor();
    notifyThemeChange(nextMode);
}

function initColorTheme() {
    document.querySelectorAll('.js-theme-toggle').forEach(function(btn) {
        btn.addEventListener('click', function() {
            changeColorTheme();
        });
    });
    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
            if (getCurrentThemeMode() === 'system') {
                applySystemColorTheme(e.matches);
            }
        });
    }
    updateThemeButtonLabels(getCurrentThemeMode());
    setAccentColorBasedOnTextColor();
}
