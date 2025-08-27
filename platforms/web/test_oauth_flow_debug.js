console.log('🔍 Comprehensive OAuth Flow Debug...');

const supabaseUrl = 'https://czkkzstoejzcejearcth.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a2t6c3RvZWp6Y2VqZWFyY3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MDU2NTIsImV4cCI6MjA2Njk4MTY1Mn0.TsEIp7nRpfPSBl52VyHmT_FFr8KoGY2Tp1YprAqL5G8';

console.log('1️⃣ Testing OAuth URL Generation...');
const redirectUrl = 'http://localhost:3000/auth/callback';
const oauthUrl = `${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectUrl)}`;

console.log('   Generated OAuth URL:', oauthUrl);
console.log('   Redirect URL:', redirectUrl);

// Test the OAuth URL
fetch(oauthUrl, {
  method: 'GET',
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  },
  redirect: 'manual' // Don't follow redirects
})
.then(response => {
  console.log('✅ OAuth URL Response:');
  console.log('   Status:', response.status);
  console.log('   Headers:', Object.fromEntries(response.headers.entries()));
  
  if (response.status === 302) {
    const location = response.headers.get('location');
    console.log('   Redirect Location:', location);
    
    if (location && location.includes('accounts.google.com')) {
      console.log('🎉 SUCCESS: Google OAuth URL generated correctly!');
      console.log('   The OAuth flow should work now.');
    } else {
      console.log('⚠️  Redirect location is not Google OAuth');
    }
  } else {
    console.log('⚠️  Unexpected response status:', response.status);
  }
})
.catch(error => {
  console.error('❌ OAuth URL test error:', error);
});

console.log('\n2️⃣ Testing Supabase OAuth Settings...');
fetch(`${supabaseUrl}/auth/v1/settings`, {
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  }
})
.then(response => response.json())
.then(data => {
  console.log('✅ Supabase OAuth Configuration:');
  console.log('   Google OAuth:', data.external?.google ? '✅ ENABLED' : '❌ DISABLED');
  
  if (data.external?.google) {
    console.log('   Client ID:', data.external.google.client_id);
    console.log('   Redirect URLs:', data.external.google.redirect_urls);
    
    // Check if our redirect URL is in the allowed list
    const allowedRedirects = data.external.google.redirect_urls || [];
    const hasLocalhost = allowedRedirects.some(url => url.includes('localhost:3000'));
    console.log('   Localhost redirect allowed:', hasLocalhost ? '✅ YES' : '❌ NO');
  }
})
.catch(error => {
  console.error('❌ OAuth settings error:', error);
});

console.log('\n3️⃣ Browser Testing Instructions:');
console.log('   Open browser console (F12) and look for:');
console.log('   - "Starting OAuth sign-in with google..."');
console.log('   - Any error messages');
console.log('   - Network requests to Google OAuth');
