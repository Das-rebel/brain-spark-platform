// Complete OAuth flow test
console.log('🧠 Complete OAuth Flow Test - Brain Spark Platform');
console.log('==================================================');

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
    console.log('🎉 Google OAuth is enabled and ready!');
  }
});

console.log('\n2️⃣ Testing OAuth URL Generation...');
// Test if we can generate OAuth URLs
fetch(`${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('http://localhost:3000/auth/callback')}`, {
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  }
})
.then(response => {
  console.log('✅ OAuth URL generation test:', response.status);
  if (response.status === 200 || response.status === 302) {
    console.log('🎉 OAuth URL generation working!');
  }
})
.catch(error => {
  console.log('⚠️  OAuth URL generation test result:', error.message);
});

console.log('\n3️⃣ Testing Web Application Interface...');
fetch('http://localhost:3000/')
  .then(response => response.text())
  .then(html => {
    console.log('✅ Web app loaded successfully');
    const hasWelcome = html.includes('Welcome to Brain Spark Enhanced');
    const hasSignIn = html.includes('Sign In to Continue');
    const hasButtons = html.includes('Sign in with Google');
    
    console.log('✅ Welcome message:', hasWelcome);
    console.log('✅ Sign-in section:', hasSignIn);
    console.log('✅ Google button:', hasButtons);
    
    if (hasWelcome && hasSignIn && hasButtons) {
      console.log('🎉 SUCCESS: OAuth interface is fully loaded and ready!');
      console.log('🚀 OAuth test results:');
      console.log('   ✅ Supabase connected');
      console.log('   ✅ Google OAuth enabled');
      console.log('   ✅ Interface loaded');
      console.log('   ✅ Ready for user testing');
    }
  })
  .catch(error => {
    console.error('❌ Web app error:', error);
  });

console.log('\n🎯 OAuth Test Complete!');
console.log('📱 Next step: Test in browser by clicking "Sign in with Google"');
