console.log('🧠 Testing OAuth Flow NOW...');

const supabaseUrl = 'https://czkkzstoejzcejearcth.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a2t6c3RvZWp6Y2VqZWFyY3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MDU2NTIsImV4cCI6MjA2Njk4MTY1Mn0.TsEIp7nRpfPSBl52VyHmT_FFr8KoGY2Tp1YprAqL5G8';

console.log('1️⃣ Testing OAuth URL Generation...');
const redirectUrl = 'http://localhost:3000/auth/callback';
const oauthUrl = `${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectUrl)}`;

console.log('   Testing OAuth URL:', oauthUrl);

// Test the OAuth URL
fetch(oauthUrl, {
  method: 'GET',
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  },
  redirect: 'manual'
})
.then(response => {
  console.log('✅ OAuth URL Response:');
  console.log('   Status:', response.status);
  
  if (response.status === 302) {
    const location = response.headers.get('location');
    console.log('   Redirect Location:', location);
    
    if (location && location.includes('accounts.google.com')) {
      console.log('🎉 SUCCESS: Google OAuth URL generated!');
      console.log('   Now test in browser by clicking "Sign in with Google"');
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

console.log('\n2️⃣ Browser Testing Instructions:');
console.log('   Go to: http://localhost:3000/');
console.log('   Click "Sign in with Google"');
console.log('   Check if Google OAuth popup opens');
console.log('   Look for any error messages');
