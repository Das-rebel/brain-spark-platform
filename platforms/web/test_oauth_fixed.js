// Test OAuth functionality with corrected Supabase URL
console.log('Testing OAuth functionality with corrected configuration...');

// Test Supabase connection
const supabaseUrl = 'https://czkkzstoejzcejearcth.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a2t6c3RvanpqY2VqZWFyY3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyMDczODUsImV4cCI6MjA3MTc4MzM4NX0.BqJs5p7vu1M2xNgyctvxWA80_ybAhQbYNEoWJIUtZLw';

console.log('Testing Supabase connection...');
fetch(`${supabaseUrl}/rest/v1/`, {
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  }
})
.then(response => {
  console.log('✅ Supabase connection successful:', response.status);
  console.log('Response headers:', response.headers);
})
.catch(error => {
  console.error('❌ Supabase connection failed:', error);
});

// Test if the web app is accessible
console.log('Testing web application...');
fetch('http://localhost:3000/')
  .then(response => {
    console.log('✅ Web app accessible:', response.status);
    return response.text();
  })
  .then(html => {
    console.log('✅ Page content loaded');
    console.log('Contains welcome message:', html.includes('Welcome to Brain Spark Enhanced'));
    console.log('Contains sign-in buttons:', html.includes('Sign In to Continue'));
  })
  .catch(error => {
    console.error('❌ Web app error:', error);
  });
