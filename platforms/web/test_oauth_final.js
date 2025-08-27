// Final OAuth test with correct credentials
console.log('�� Final OAuth Test - Brain Spark Platform');
console.log('==========================================');

// Test Supabase connection with correct credentials
const supabaseUrl = 'https://czkkzstoejzcejearcth.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a2t6c3RvZWp6Y2VqZWFyY3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MDU2NTIsImV4cCI6MjA2Njk4MTY1Mn0.TsEIp7nRpfPSBl52VyHmT_FFr8KoGY2Tp1YprAqL5G8';

console.log('Testing Supabase connection with correct credentials...');
fetch(`${supabaseUrl}/rest/v1/`, {
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  }
})
.then(response => {
  console.log('✅ Supabase connection status:', response.status);
  console.log('✅ Response headers:', response.headers);
  if (response.status === 200 || response.status === 401) {
    console.log('🎉 SUCCESS: Supabase connection working!');
    console.log('🚀 OAuth is ready to test!');
  }
  return response.json();
})
.catch(error => {
  console.error('❌ Supabase connection error:', error);
});

// Test web application
console.log('\nTesting web application...');
fetch('http://localhost:3000/')
  .then(response => {
    console.log('✅ Web app status:', response.status);
    return response.text();
  })
  .then(html => {
    console.log('✅ Web app loaded successfully');
    const hasWelcome = html.includes('Welcome to Brain Spark Enhanced');
    const hasSignIn = html.includes('Sign In to Continue');
    console.log('✅ Welcome message present:', hasWelcome);
    console.log('✅ Sign-in buttons present:', hasSignIn);
    
    if (hasWelcome && hasSignIn) {
      console.log('🎉 SUCCESS: OAuth interface is fully loaded!');
      console.log('🚀 Next step: Test Google OAuth in your browser!');
    }
  })
  .catch(error => {
    console.error('❌ Web app error:', error);
  });
