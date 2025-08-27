// Debug browser rendering issues
console.log('🔍 Debugging Browser Rendering Issues...');

// Test 1: Check if React is loading
fetch('http://localhost:3000/')
  .then(response => response.text())
  .then(html => {
    console.log('📄 HTML Content Analysis:');
    console.log('   Total length:', html.length);
    console.log('   Contains React:', html.includes('react'));
    console.log('   Contains Vite:', html.includes('vite'));
    console.log('   Contains root div:', html.includes('id="root"'));
    
    // Look for specific content
    const contentChecks = [
      'Welcome to Brain Spark Enhanced',
      'Sign In to Continue', 
      'Sign in with Google',
      'useAuth',
      'AuthProvider'
    ];
    
    contentChecks.forEach(check => {
      const found = html.includes(check);
      console.log(`   "${check}":`, found ? '✅ FOUND' : '❌ NOT FOUND');
    });
    
    // Check for JavaScript errors
    if (html.includes('error') || html.includes('Error')) {
      console.log('⚠️  Potential errors found in HTML');
    }
    
    console.log('\n🎯 Analysis Complete!');
    if (html.includes('Welcome to Brain Spark Enhanced')) {
      console.log('✅ OAuth interface is rendering correctly');
    } else {
      console.log('❌ OAuth interface not rendering - JavaScript issue detected');
      console.log('🔧 Need to check browser console for errors');
    }
  })
  .catch(error => {
    console.error('❌ Debug error:', error);
  });
