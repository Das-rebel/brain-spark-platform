import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { Button, Input, Dropdown, Switch, Badge } from '../ui';
const SmartRuleBuilder = ({ rules, onChange }) => {
    const { state: bookmarkState } = useBookmarks();
    const [testResults, setTestResults] = useState({});
    const [showTestResults, setShowTestResults] = useState(false);
    const ruleTypeOptions = [
        { label: 'URL Pattern', value: 'url_pattern', description: 'Match based on URL structure' },
        { label: 'Domain', value: 'domain', description: 'Match specific domains' },
        { label: 'Tag', value: 'tag', description: 'Match bookmark tags' },
        { label: 'Title Keyword', value: 'title_keyword', description: 'Match words in title' },
        { label: 'Content Analysis', value: 'content_analysis', description: 'Match content or description' },
    ];
    const conditionOptions = [
        { label: 'Contains', value: 'contains' },
        { label: 'Equals', value: 'equals' },
        { label: 'Starts with', value: 'starts_with' },
        { label: 'Ends with', value: 'ends_with' },
        { label: 'Matches regex', value: 'matches_regex' },
    ];
    const addRule = () => {
        const newRule = {
            id: `rule-${Date.now()}`,
            type: 'domain',
            condition: 'contains',
            value: '',
            case_sensitive: false,
            enabled: true,
            priority: rules.length + 1,
        };
        onChange([...rules, newRule]);
    };
    const updateRule = (ruleId, updates) => {
        const updatedRules = rules.map(rule => rule.id === ruleId ? { ...rule, ...updates } : rule);
        onChange(updatedRules);
    };
    const deleteRule = (ruleId) => {
        const updatedRules = rules.filter(rule => rule.id !== ruleId);
        onChange(updatedRules);
    };
    const moveRule = (ruleId, direction) => {
        const ruleIndex = rules.findIndex(rule => rule.id === ruleId);
        if (ruleIndex === -1)
            return;
        const newIndex = direction === 'up' ? ruleIndex - 1 : ruleIndex + 1;
        if (newIndex < 0 || newIndex >= rules.length)
            return;
        const updatedRules = [...rules];
        [updatedRules[ruleIndex], updatedRules[newIndex]] = [updatedRules[newIndex], updatedRules[ruleIndex]];
        // Update priorities
        updatedRules.forEach((rule, index) => {
            rule.priority = rules.length - index;
        });
        onChange(updatedRules);
    };
    const testRule = (rule) => {
        return bookmarkState.bookmarks.filter(bookmark => {
            let testValue;
            switch (rule.type) {
                case 'url_pattern':
                case 'domain':
                    testValue = rule.type === 'domain'
                        ? new URL(bookmark.url).hostname
                        : bookmark.url;
                    break;
                case 'title_keyword':
                    testValue = bookmark.title;
                    break;
                case 'tag':
                    return bookmark.tags.some(tag => {
                        const tagValue = rule.case_sensitive ? tag : tag.toLowerCase();
                        const ruleValue = rule.case_sensitive ? rule.value : rule.value.toLowerCase();
                        switch (rule.condition) {
                            case 'contains': return tagValue.includes(ruleValue);
                            case 'equals': return tagValue === ruleValue;
                            case 'starts_with': return tagValue.startsWith(ruleValue);
                            case 'ends_with': return tagValue.endsWith(ruleValue);
                            case 'matches_regex':
                                try {
                                    return new RegExp(ruleValue).test(tagValue);
                                }
                                catch {
                                    return false;
                                }
                            default: return false;
                        }
                    });
                case 'content_analysis':
                    testValue = bookmark.content || bookmark.description || '';
                    break;
                default:
                    return false;
            }
            if (!rule.case_sensitive) {
                testValue = testValue.toLowerCase();
            }
            const ruleValue = rule.case_sensitive ? rule.value : rule.value.toLowerCase();
            switch (rule.condition) {
                case 'contains': return testValue.includes(ruleValue);
                case 'equals': return testValue === ruleValue;
                case 'starts_with': return testValue.startsWith(ruleValue);
                case 'ends_with': return testValue.endsWith(ruleValue);
                case 'matches_regex':
                    try {
                        return new RegExp(ruleValue).test(testValue);
                    }
                    catch {
                        return false;
                    }
                default: return false;
            }
        });
    };
    const testAllRules = () => {
        const results = {};
        rules.forEach(rule => {
            if (rule.enabled && rule.value.trim()) {
                const matchingBookmarks = testRule(rule);
                results[rule.id] = matchingBookmarks.length;
            }
            else {
                results[rule.id] = 0;
            }
        });
        setTestResults(results);
        setShowTestResults(true);
    };
    const getPlaceholderText = (type) => {
        switch (type) {
            case 'url_pattern':
                return 'e.g., github.com/*/issues';
            case 'domain':
                return 'e.g., github.com';
            case 'tag':
                return 'e.g., programming';
            case 'title_keyword':
                return 'e.g., tutorial';
            case 'content_analysis':
                return 'e.g., react hooks';
            default:
                return 'Enter value...';
        }
    };
    const getExampleText = (rule) => {
        if (!rule.value)
            return '';
        const examples = {
            url_pattern: `URLs ${rule.condition === 'contains' ? 'containing' : rule.condition.replace('_', ' ')} "${rule.value}"`,
            domain: `Bookmarks from ${rule.value}`,
            tag: `Bookmarks tagged with "${rule.value}"`,
            title_keyword: `Titles ${rule.condition === 'contains' ? 'containing' : rule.condition.replace('_', ' ')} "${rule.value}"`,
            content_analysis: `Content ${rule.condition === 'contains' ? 'containing' : rule.condition.replace('_', ' ')} "${rule.value}"`,
        };
        return examples[rule.type] || '';
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("div", { className: "text-sm text-[var(--color-muted-foreground)]", children: "Rules are applied in priority order. Higher rules take precedence." }), _jsxs("div", { className: "flex gap-2", children: [rules.length > 0 && (_jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: testAllRules, children: "Test Rules" })), _jsx(Button, { type: "button", size: "sm", onClick: addRule, children: "Add Rule" })] })] }), showTestResults && (_jsxs("div", { className: "bg-[var(--color-japanese-washi)] rounded-lg p-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h4", { className: "text-sm font-medium text-[var(--color-base-foreground)]", children: "Test Results" }), _jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => setShowTestResults(false), children: "\u00D7" })] }), _jsx("div", { className: "space-y-2", children: rules.map(rule => (_jsxs("div", { className: "flex justify-between text-sm", children: [_jsxs("span", { className: "text-[var(--color-base-foreground)]", children: [rule.type.replace('_', ' ').toUpperCase(), ": ", rule.value || 'No value'] }), _jsxs(Badge, { variant: testResults[rule.id] > 0 ? 'default' : 'secondary', children: [testResults[rule.id], " matches"] })] }, rule.id))) })] })), _jsx("div", { className: "space-y-4", children: rules.length === 0 ? (_jsxs("div", { className: "text-center py-8 text-[var(--color-muted-foreground)]", children: [_jsx("div", { className: "mb-4", children: _jsx("svg", { className: "w-12 h-12 mx-auto", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1, d: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 7.172V5L8 4z" }) }) }), _jsx("h3", { className: "text-sm font-medium mb-2", children: "No smart rules defined" }), _jsx("p", { className: "text-xs mb-4", children: "Create rules to automatically organize bookmarks based on patterns" }), _jsx(Button, { type: "button", size: "sm", onClick: addRule, children: "Create First Rule" })] })) : (rules.map((rule, index) => (_jsxs("div", { className: `border border-[var(--color-border)] rounded-lg p-4 ${rule.enabled ? 'bg-[var(--color-base-card)]' : 'bg-[var(--color-muted-default)] bg-opacity-30'}`, children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsxs("div", { className: "flex items-center space-x-1", children: [_jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => moveRule(rule.id, 'up'), disabled: index === 0, children: _jsx("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 15l7-7 7 7" }) }) }), _jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => moveRule(rule.id, 'down'), disabled: index === rules.length - 1, children: _jsx("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 9l-7 7-7-7" }) }) })] }), _jsxs(Badge, { variant: "outline", size: "sm", children: ["Priority ", rule.priority] }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx(Switch, { checked: rule.enabled, onCheckedChange: (checked) => updateRule(rule.id, { enabled: checked }) }), _jsx("span", { className: "text-sm text-[var(--color-base-foreground)]", children: rule.enabled ? 'Enabled' : 'Disabled' })] })] }), _jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => deleteRule(rule.id), className: "text-red-600 hover:text-red-700", children: _jsx("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" }) }) })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 mb-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-[var(--color-base-foreground)] mb-1", children: "Rule Type" }), _jsx(Dropdown, { options: ruleTypeOptions, value: rule.type, onSelect: (value) => updateRule(rule.id, { type: value }), disabled: !rule.enabled })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-[var(--color-base-foreground)] mb-1", children: "Condition" }), _jsx(Dropdown, { options: conditionOptions, value: rule.condition, onSelect: (value) => updateRule(rule.id, { condition: value }), disabled: !rule.enabled })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-[var(--color-base-foreground)] mb-1", children: "Value" }), _jsx(Input, { placeholder: getPlaceholderText(rule.type), value: rule.value, onChange: (e) => updateRule(rule.id, { value: e.target.value }), disabled: !rule.enabled })] })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("input", { type: "checkbox", id: `case-sensitive-${rule.id}`, checked: rule.case_sensitive || false, onChange: (e) => updateRule(rule.id, { case_sensitive: e.target.checked }), disabled: !rule.enabled, className: "rounded border-[var(--color-border)] text-[var(--color-accent-default)] focus:ring-[var(--color-ring)]" }), _jsx("label", { htmlFor: `case-sensitive-${rule.id}`, className: "text-xs text-[var(--color-base-foreground)]", children: "Case sensitive" })] }), showTestResults && (_jsxs(Badge, { variant: testResults[rule.id] > 0 ? 'default' : 'secondary', children: [testResults[rule.id], " matches"] }))] }), rule.value && rule.enabled && (_jsxs("div", { className: "mt-3 p-2 bg-[var(--color-muted-default)] bg-opacity-30 rounded text-xs text-[var(--color-muted-foreground)]", children: [_jsx("strong", { children: "Preview:" }), " ", getExampleText(rule)] }))] }, rule.id)))) }), rules.length > 0 && (_jsxs("div", { className: "bg-[var(--color-japanese-washi)] bg-opacity-50 rounded-lg p-4", children: [_jsx("h4", { className: "text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "How Smart Rules Work" }), _jsxs("ul", { className: "text-xs text-[var(--color-muted-foreground)] space-y-1", children: [_jsx("li", { children: "\u2022 Rules are applied in priority order (higher numbers first)" }), _jsx("li", { children: "\u2022 A bookmark matches if it satisfies any enabled rule" }), _jsx("li", { children: "\u2022 Rules are automatically applied when new bookmarks are added" }), _jsx("li", { children: "\u2022 Use \"Test Rules\" to see how many current bookmarks match" }), _jsx("li", { children: "\u2022 Regex patterns must be valid JavaScript regular expressions" })] })] }))] }));
};
export default SmartRuleBuilder;
