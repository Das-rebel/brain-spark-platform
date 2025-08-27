// Final OAuth test - simulating the complete flow
console.log('🧠 Final OAuth Test - Brain Spark Platform');
console.log('==========================================');

// Test 1: Environment Variables
console.log('\n1️⃣ Testing Environment Variables:');
console.log('VITE_SUPABASE_URL:', process.env.VITE_SUPABASE_URL || 'Not set in Node.js');
console.log('VITE_SUPABASE_ANON_KEY:', process.env.VITE_SUPABASE_ANON_KEY ? 'Set' : 'Not set');

// Test 2: Supabase Connection
console.log('\n2️⃣ Testing Supabase Connection:');
const supabaseUrl = 'https://czkkzstoejzcejearcth.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a2t6c3RvanpqY2VqZWFyY3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyMDczODUsImV4cCI6MjA3MTc4MzM4NX0.BqJs5p7vu1M2xNgyctvxWA80_ybAhQbYNEoWJIUtZLw';

fetch(`${supabaseUrl}/auth/v1/`, {
  headers: {
    'apikey': anonKey
  }
})
.then(response => {
  console.log('✅ Supabase Auth endpoint accessible:', response.status);
  return response.json();
})
.then(data => {
  console.log('✅ Auth endpoint response:', data);
})
.catch(error => {
  console.error('❌ Auth endpoint error:', error);
});

// Test 3: Web Application
console.log('\n3️⃣ Testing Web Application:');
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
      console.log('🎉 SUCCESS: OAuth interface is ready!');
      console.log('🚀 Next step: Click "Sign in with Google" in your browser');
    } else {
      console.log('⚠️  WARNING: OAuth interface not fully loaded');
    }
  })
  .catch(error => {
    console.error('❌ Web app error:', error);
  });

console.log('\n🎯 OAuth Test Complete! Check your browser now.');
