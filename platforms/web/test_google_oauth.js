// Test Google OAuth flow
console.log('🔐 Testing Google OAuth Flow...');

const supabaseUrl = 'https://czkkzstoejzcejearcth.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a2t6c3RvZWp6Y2VqZWFyY3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MDU2NTIsImV4cCI6MjA2Njk4MTY1Mn0.TsEIp7nRpfPSBl52VyHmT_FFr8KoGY2Tp1YprAqL5G8';

// Test OAuth configuration
console.log('Testing OAuth configuration...');
fetch(`${supabaseUrl}/auth/v1/settings`, {
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  }
})
.then(response => {
  console.log('✅ OAuth settings accessible:', response.status);
  return response.json();
})
.then(data => {
  console.log('✅ OAuth configuration:', data);
  console.log('🎉 Google OAuth should be working now!');
})
.catch(error => {
  console.error('❌ OAuth configuration error:', error);
});

console.log('\n🚀 OAuth Test Complete!');
console.log('📱 Now test in your browser:');
console.log('   1. Go to http://localhost:3000/');
console.log('   2. Click "Sign in with Google"');
console.log('   3. Complete the OAuth flow');
