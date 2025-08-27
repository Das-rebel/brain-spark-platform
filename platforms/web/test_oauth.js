// Test OAuth functionality
console.log('Testing OAuth functionality...');

// Test if we can access the page
fetch('http://localhost:3000/')
  .then(response => {
    console.log('Page response status:', response.status);
    return response.text();
  })
  .then(html => {
    console.log('Page loaded successfully');
    console.log('Contains welcome message:', html.includes('Welcome to Brain Spark Enhanced'));
    console.log('Contains sign-in buttons:', html.includes('Sign In to Continue'));
  })
  .catch(error => {
    console.error('Error loading page:', error);
  });

// Test if Supabase is accessible
fetch('https://srjirjaldpdvsafsuyves.supabase.co/rest/v1/', {
  headers: {
    'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyamlyamFsZHBkdnNhZnN1eWVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyMDczODUsImV4cCI6MjA3MTc4MzM4NX0.BqJs5p7vu1M2xNgyctvxWA80_ybAhQbYNEoWJIUtZLw'
  }
})
.then(response => {
  console.log('Supabase connection status:', response.status);
})
.catch(error => {
  console.error('Supabase connection error:', error);
});
