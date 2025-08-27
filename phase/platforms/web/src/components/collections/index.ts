// Smart Collections & Organization System Components Export
export { default as CollectionManager } from './CollectionManager';
export { default as CollectionFolderTree } from './CollectionFolderTree';
export { default as CollectionSettings } from './CollectionSettings';
export { default as SmartRuleBuilder } from './SmartRuleBuilder';
export { default as CollectionSharingModal } from './CollectionSharingModal';

// Context and hooks export
export { CollectionProvider, useCollections } from '../../contexts/CollectionContext';

// Types export for easy access
export type {
  Collection,
  SmartCollectionRule,
  CollectionTemplate,
  CollectionSharingPermissions,
  CollectionUserPermission,
  CollectionAnalytics,
  CollectionView,
  CollectionSortOrder,
  DragDropResult,
  CollectionDragItem,
} from '../../types';