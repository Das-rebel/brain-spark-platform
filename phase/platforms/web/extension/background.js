// Brain Spark Chrome Extension - Background Service Worker

const BRAIN_SPARK_API_URL = 'https://brain-spark.app/api';
const LOCAL_API_URL = 'http://localhost:3000/api';

let apiUrl = BRAIN_SPARK_API_URL;
let userToken = null;

// Initialize extension
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('Brain Spark extension installed:', details);
  
  // Set up context menus
  await setupContextMenus();
  
  // Check for local development
  try {
    const response = await fetch(`${LOCAL_API_URL}/health`);
    if (response.ok) {
      apiUrl = LOCAL_API_URL;
      console.log('Using local API');
    }
  } catch (error) {
    console.log('Using production API');
  }
  
  // Load user token from storage
  const result = await chrome.storage.local.get(['userToken', 'apiUrl']);
  if (result.userToken) {
    userToken = result.userToken;
  }
  if (result.apiUrl) {
    apiUrl = result.apiUrl;
  }
});

// Setup context menus
async function setupContextMenus() {
  // Remove existing menus
  await chrome.contextMenus.removeAll();
  
  // Add new menus
  chrome.contextMenus.create({
    id: 'add-to-brain-spark',
    title: 'Add to Brain Spark',
    contexts: ['link', 'page']
  });
  
  chrome.contextMenus.create({
    id: 'add-with-tags',
    title: 'Add with Tags...',
    contexts: ['link', 'page']
  });
  
  chrome.contextMenus.create({
    id: 'add-to-collection',
    title: 'Add to Collection...',
    contexts: ['link', 'page']
  });
  
  // Add separator
  chrome.contextMenus.create({
    id: 'separator-1',
    type: 'separator',
    contexts: ['link', 'page']
  });
  
  // Add submenu for collections
  chrome.contextMenus.create({
    id: 'collections',
    title: 'Add to Collection',
    contexts: ['link', 'page']
  });
  
  // Load user collections
  await loadUserCollections();
}

// Load user collections for context menu
async function loadUserCollections() {
  try {
    const response = await fetch(`${apiUrl}/collections`, {
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const collections = await response.json();
      
      // Remove existing collection items
      chrome.contextMenus.remove('collections');
      
      // Recreate collections menu
      chrome.contextMenus.create({
        id: 'collections',
        title: 'Add to Collection',
        contexts: ['link', 'page']
      });
      
      // Add collection items
      collections.forEach(collection => {
        chrome.contextMenus.create({
          id: `collection-${collection.id}`,
          title: collection.name,
          parentId: 'collections',
          contexts: ['link', 'page']
        });
      });
    }
  } catch (error) {
    console.error('Failed to load collections:', error);
  }
}

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const { menuItemId } = info;
  
  try {
    switch (menuItemId) {
      case 'add-to-brain-spark':
        await addBookmark(info, tab);
        break;
        
      case 'add-with-tags':
        await showTagDialog(info, tab);
        break;
        
      case 'add-to-collection':
        await showCollectionDialog(info, tab);
        break;
        
      default:
        if (menuItemId.startsWith('collection-')) {
          const collectionId = menuItemId.replace('collection-', '');
          await addBookmarkToCollection(info, tab, collectionId);
        }
        break;
    }
  } catch (error) {
    console.error('Context menu action failed:', error);
    showNotification('Failed to add bookmark', 'error');
  }
});

// Add bookmark to Brain Spark
async function addBookmark(info, tab) {
  const url = info.linkUrl || info.pageUrl || tab.url;
  const title = tab.title || 'Untitled';
  
  const bookmarkData = {
    url,
    title,
    description: tab.description || '',
    tags: [],
    metadata: {
      source: 'chrome-extension',
      tab_id: tab.id,
      window_id: tab.windowId
    }
  };
  
  const response = await fetch(`${apiUrl}/bookmarks`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(bookmarkData)
  });
  
  if (response.ok) {
    const bookmark = await response.json();
    showNotification('Bookmark added successfully!', 'success');
    
    // Send message to content script to update UI
    chrome.tabs.sendMessage(tab.id, {
      type: 'BOOKMARK_ADDED',
      bookmark
    });
  } else {
    throw new Error('Failed to add bookmark');
  }
}

// Add bookmark to specific collection
async function addBookmarkToCollection(info, tab, collectionId) {
  const url = info.linkUrl || info.pageUrl || tab.url;
  const title = tab.title || 'Untitled';
  
  const bookmarkData = {
    url,
    title,
    description: tab.description || '',
    tags: [],
    collection_id: collectionId,
    metadata: {
      source: 'chrome-extension',
      tab_id: tab.id,
      window_id: tab.windowId
    }
  };
  
  const response = await fetch(`${apiUrl}/bookmarks`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(bookmarkData)
  });
  
  if (response.ok) {
    const bookmark = await response.json();
    showNotification(`Added to collection!`, 'success');
  } else {
    throw new Error('Failed to add bookmark to collection');
  }
}

// Show tag dialog
async function showTagDialog(info, tab) {
  // Send message to content script to show tag dialog
  chrome.tabs.sendMessage(tab.id, {
    type: 'SHOW_TAG_DIALOG',
    url: info.linkUrl || info.pageUrl || tab.url,
    title: tab.title || 'Untitled'
  });
}

// Show collection dialog
async function showCollectionDialog(info, tab) {
  // Send message to content script to show collection dialog
  chrome.tabs.sendMessage(tab.id, {
    type: 'SHOW_COLLECTION_DIALOG',
    url: info.linkUrl || info.pageUrl || tab.url,
    title: tab.title || 'Untitled'
  });
}

// Handle commands
chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  switch (command) {
    case 'quick-add':
      await addBookmark({}, tab);
      break;
      
    case '_execute_action':
      // Open Brain Spark in new tab
      chrome.tabs.create({ url: apiUrl.replace('/api', '') });
      break;
  }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  try {
    switch (message.type) {
      case 'ADD_BOOKMARK':
        const result = await addBookmark(message.data, sender.tab);
        sendResponse({ success: true, bookmark: result });
        break;
        
      case 'GET_COLLECTIONS':
        const collections = await getCollections();
        sendResponse({ success: true, collections });
        break;
        
      case 'AUTHENTICATE':
        const authResult = await authenticate(message.data);
        sendResponse({ success: true, token: authResult.token });
        break;
        
      default:
        sendResponse({ success: false, error: 'Unknown message type' });
    }
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
  
  return true; // Keep message channel open for async response
});

// Get user collections
async function getCollections() {
  const response = await fetch(`${apiUrl}/collections`, {
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (response.ok) {
    return await response.json();
  } else {
    throw new Error('Failed to fetch collections');
  }
}

// Authenticate user
async function authenticate(credentials) {
  const response = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(credentials)
  });
  
  if (response.ok) {
    const result = await response.json();
    userToken = result.token;
    
    // Store token
    await chrome.storage.local.set({ userToken: result.token });
    
    return result;
  } else {
    throw new Error('Authentication failed');
  }
}

// Show notification
function showNotification(message, type = 'info') {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon-128x128.png',
    title: 'Brain Spark',
    message: message
  });
}

// Handle storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    if (changes.userToken) {
      userToken = changes.userToken.newValue;
    }
    if (changes.apiUrl) {
      apiUrl = changes.apiUrl.newValue;
    }
  }
});

// Handle tab updates to refresh context menus
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Refresh collections if needed
    loadUserCollections();
  }
});

// Handle extension icon click
chrome.action.onClicked.addListener(async (tab) => {
  // Open Brain Spark popup or navigate to main app
  chrome.tabs.create({ url: apiUrl.replace('/api', '') });
});

// Periodic sync of collections
setInterval(async () => {
  if (userToken) {
    await loadUserCollections();
  }
}, 300000); // Every 5 minutes
