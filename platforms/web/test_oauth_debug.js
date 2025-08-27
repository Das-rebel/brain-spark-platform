console.log('🔍 Debugging OAuth Sign-in Issue...');

const supabaseUrl = 'https://czkkzstoejzcejearcth.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a2t6c3RvZWp6Y2VqZWFyY3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MDU2NTIsImV4cCI6MjA2Njk4MTY1Mn0.TsEIp7nRpfPSBl52VyHmT_FFr8KoGY2Tp1YprAqL5G8';

console.log('1️⃣ Testing Supabase OAuth Configuration...');
fetch(`${supabaseUrl}/auth/v1/settings`, {
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  }
})
.then(response => response.json())
.then(data => {
  console.log('✅ OAuth Configuration:');
  console.log('   Google OAuth:', data.external?.google ? '✅ ENABLED' : '❌ DISABLED');
  console.log('   GitHub OAuth:', data.external?.github ? '✅ ENABLED' : '❌ DISABLED');
  
  if (data.external?.google) {
    console.log('🎉 Google OAuth is enabled!');
    console.log('   Client ID:', data.external.google.client_id);
    console.log('   Redirect URLs:', data.external.google.redirect_urls);
  }
})
.catch(error => {
  console.error('❌ OAuth config error:', error);
});

console.log('\n2️⃣ Testing OAuth URL Generation...');
const redirectUrl = 'http://localhost:3000/auth/callback';
const oauthUrl = `${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectUrl)}`;

console.log('   OAuth URL:', oauthUrl);
console.log('   Redirect URL:', redirectUrl);

fetch(oauthUrl, {
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  }
})
.then(response => {
  console.log('✅ OAuth URL test response:', response.status);
  if (response.status === 200 || response.status === 302) {
    console.log('🎉 OAuth URL generation working!');
  }
})
.catch(error => {
  console.log('⚠️  OAuth URL test error:', error.message);
});

console.log('\n3️⃣ Testing Browser Console...');
console.log('   Please check browser console for any JavaScript errors');
console.log('   Look for: "Starting OAuth sign-in with google..."');
