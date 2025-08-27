import React, { useState } from 'react';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { Button, Input, Dropdown, Switch, Badge } from '../ui';
import type { SmartCollectionRule, Bookmark } from '../../types';

interface SmartRuleBuilderProps {
  rules: SmartCollectionRule[];
  onChange: (rules: SmartCollectionRule[]) => void;
}

const SmartRuleBuilder: React.FC<SmartRuleBuilderProps> = ({ rules, onChange }) => {
  const { state: bookmarkState } = useBookmarks();
  const [testResults, setTestResults] = useState<{ [ruleId: string]: number }>({});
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
    const newRule: SmartCollectionRule = {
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

  const updateRule = (ruleId: string, updates: Partial<SmartCollectionRule>) => {
    const updatedRules = rules.map(rule =>
      rule.id === ruleId ? { ...rule, ...updates } : rule
    );
    onChange(updatedRules);
  };

  const deleteRule = (ruleId: string) => {
    const updatedRules = rules.filter(rule => rule.id !== ruleId);
    onChange(updatedRules);
  };

  const moveRule = (ruleId: string, direction: 'up' | 'down') => {
    const ruleIndex = rules.findIndex(rule => rule.id === ruleId);
    if (ruleIndex === -1) return;

    const newIndex = direction === 'up' ? ruleIndex - 1 : ruleIndex + 1;
    if (newIndex < 0 || newIndex >= rules.length) return;

    const updatedRules = [...rules];
    [updatedRules[ruleIndex], updatedRules[newIndex]] = [updatedRules[newIndex], updatedRules[ruleIndex]];
    
    // Update priorities
    updatedRules.forEach((rule, index) => {
      rule.priority = rules.length - index;
    });

    onChange(updatedRules);
  };

  const testRule = (rule: SmartCollectionRule): Bookmark[] => {
    return bookmarkState.bookmarks.filter(bookmark => {
      let testValue: string;
      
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
                } catch {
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
          } catch {
            return false;
          }
        default: return false;
      }
    });
  };

  const testAllRules = () => {
    const results: { [ruleId: string]: number } = {};
    
    rules.forEach(rule => {
      if (rule.enabled && rule.value.trim()) {
        const matchingBookmarks = testRule(rule);
        results[rule.id] = matchingBookmarks.length;
      } else {
        results[rule.id] = 0;
      }
    });

    setTestResults(results);
    setShowTestResults(true);
  };

  const getPlaceholderText = (type: SmartCollectionRule['type']): string => {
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

  const getExampleText = (rule: SmartCollectionRule): string => {
    if (!rule.value) return '';
    
    const examples = {
      url_pattern: `URLs ${rule.condition === 'contains' ? 'containing' : rule.condition.replace('_', ' ')} "${rule.value}"`,
      domain: `Bookmarks from ${rule.value}`,
      tag: `Bookmarks tagged with "${rule.value}"`,
      title_keyword: `Titles ${rule.condition === 'contains' ? 'containing' : rule.condition.replace('_', ' ')} "${rule.value}"`,
      content_analysis: `Content ${rule.condition === 'contains' ? 'containing' : rule.condition.replace('_', ' ')} "${rule.value}"`,
    };

    return examples[rule.type] || '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-[var(--color-muted-foreground)]">
          Rules are applied in priority order. Higher rules take precedence.
        </div>
        <div className="flex gap-2">
          {rules.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={testAllRules}
            >
              Test Rules
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={addRule}
          >
            Add Rule
          </Button>
        </div>
      </div>

      {/* Test Results */}
      {showTestResults && (
        <div className="bg-[var(--color-japanese-washi)] rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-[var(--color-base-foreground)]">
              Test Results
            </h4>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowTestResults(false)}
            >
              ×
            </Button>
          </div>
          <div className="space-y-2">
            {rules.map(rule => (
              <div key={rule.id} className="flex justify-between text-sm">
                <span className="text-[var(--color-base-foreground)]">
                  {rule.type.replace('_', ' ').toUpperCase()}: {rule.value || 'No value'}
                </span>
                <Badge variant={testResults[rule.id] > 0 ? 'default' : 'secondary'}>
                  {testResults[rule.id]} matches
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rules List */}
      <div className="space-y-4">
        {rules.length === 0 ? (
          <div className="text-center py-8 text-[var(--color-muted-foreground)]">
            <div className="mb-4">
              <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 7.172V5L8 4z" />
              </svg>
            </div>
            <h3 className="text-sm font-medium mb-2">No smart rules defined</h3>
            <p className="text-xs mb-4">
              Create rules to automatically organize bookmarks based on patterns
            </p>
            <Button
              type="button"
              size="sm"
              onClick={addRule}
            >
              Create First Rule
            </Button>
          </div>
        ) : (
          rules.map((rule, index) => (
            <div
              key={rule.id}
              className={`border border-[var(--color-border)] rounded-lg p-4 ${
                rule.enabled ? 'bg-[var(--color-base-card)]' : 'bg-[var(--color-muted-default)] bg-opacity-30'
              }`}
            >
              {/* Rule Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => moveRule(rule.id, 'up')}
                      disabled={index === 0}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                      </svg>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => moveRule(rule.id, 'down')}
                      disabled={index === rules.length - 1}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </Button>
                  </div>
                  
                  <Badge variant="outline" size="sm">
                    Priority {rule.priority}
                  </Badge>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={rule.enabled}
                      onCheckedChange={(checked) => updateRule(rule.id, { enabled: checked })}
                    />
                    <span className="text-sm text-[var(--color-base-foreground)]">
                      {rule.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteRule(rule.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </Button>
              </div>

              {/* Rule Configuration */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--color-base-foreground)] mb-1">
                    Rule Type
                  </label>
                  <Dropdown
                    options={ruleTypeOptions}
                    value={rule.type}
                    onSelect={(value) => updateRule(rule.id, { type: value as SmartCollectionRule['type'] })}
                    disabled={!rule.enabled}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--color-base-foreground)] mb-1">
                    Condition
                  </label>
                  <Dropdown
                    options={conditionOptions}
                    value={rule.condition}
                    onSelect={(value) => updateRule(rule.id, { condition: value as SmartCollectionRule['condition'] })}
                    disabled={!rule.enabled}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--color-base-foreground)] mb-1">
                    Value
                  </label>
                  <Input
                    placeholder={getPlaceholderText(rule.type)}
                    value={rule.value}
                    onChange={(e) => updateRule(rule.id, { value: e.target.value })}
                    disabled={!rule.enabled}
                  />
                </div>
              </div>

              {/* Additional Options */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={`case-sensitive-${rule.id}`}
                    checked={rule.case_sensitive || false}
                    onChange={(e) => updateRule(rule.id, { case_sensitive: e.target.checked })}
                    disabled={!rule.enabled}
                    className="rounded border-[var(--color-border)] text-[var(--color-accent-default)] focus:ring-[var(--color-ring)]"
                  />
                  <label
                    htmlFor={`case-sensitive-${rule.id}`}
                    className="text-xs text-[var(--color-base-foreground)]"
                  >
                    Case sensitive
                  </label>
                </div>

                {showTestResults && (
                  <Badge variant={testResults[rule.id] > 0 ? 'default' : 'secondary'}>
                    {testResults[rule.id]} matches
                  </Badge>
                )}
              </div>

              {/* Rule Preview */}
              {rule.value && rule.enabled && (
                <div className="mt-3 p-2 bg-[var(--color-muted-default)] bg-opacity-30 rounded text-xs text-[var(--color-muted-foreground)]">
                  <strong>Preview:</strong> {getExampleText(rule)}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Rule Application Info */}
      {rules.length > 0 && (
        <div className="bg-[var(--color-japanese-washi)] bg-opacity-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-[var(--color-base-foreground)] mb-2">
            How Smart Rules Work
          </h4>
          <ul className="text-xs text-[var(--color-muted-foreground)] space-y-1">
            <li>• Rules are applied in priority order (higher numbers first)</li>
            <li>• A bookmark matches if it satisfies any enabled rule</li>
            <li>• Rules are automatically applied when new bookmarks are added</li>
            <li>• Use "Test Rules" to see how many current bookmarks match</li>
            <li>• Regex patterns must be valid JavaScript regular expressions</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default SmartRuleBuilder;