// Test OAuth after enabling Google provider
console.log('🔐 Testing Google OAuth After Enable...');

const supabaseUrl = 'https://czkkzstoejzcejearcth.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a2t6c3RvZWp6Y2VqZWFyY3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MDU2NTIsImV4cCI6MjA2Njk4MTY1Mn0.TsEIp7nRpfPSBl52VyHmT_FFr8KoGY2Tp1YprAqL5G8';

console.log('Verifying Google OAuth is now enabled...');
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
  console.log('✅ OAuth configuration updated:');
  console.log('   Google OAuth:', data.external?.google ? '✅ ENABLED' : '❌ DISABLED');
  console.log('   GitHub OAuth:', data.external?.github ? '✅ ENABLED' : '❌ DISABLED');
  
  if (data.external?.google) {
    console.log('🎉 SUCCESS: Google OAuth is now enabled!');
    console.log('🚀 Ready to test OAuth sign-in!');
  } else {
    console.log('⚠️  Google OAuth still appears disabled');
  }
})
.catch(error => {
  console.error('❌ OAuth configuration error:', error);
});

console.log('\n🧠 Testing complete OAuth flow...');
