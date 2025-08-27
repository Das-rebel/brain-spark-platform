console.log('🔍 Checking Google OAuth Configuration...');

const supabaseUrl = 'https://czkkzstoejzcejearcth.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6a2t6c3RvZWp6Y2VqZWFyY3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MDU2NTIsImV4cCI6MjA2Njk4MTY1Mn0.TsEIp7nRpfPSBl52VyHmT_FFr8KoGY2Tp1YprAqL5G8';

console.log('1️⃣ Current OAuth Configuration:');
fetch(`${supabaseUrl}/auth/v1/settings`, {
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`
  }
})
.then(response => response.json())
.then(data => {
  console.log('✅ Supabase OAuth Settings:');
  console.log('   Google OAuth:', data.external?.google ? '✅ ENABLED' : '❌ DISABLED');
  
  if (data.external?.google) {
    console.log('   Client ID:', data.external.google.client_id);
    console.log('   Redirect URLs:', data.external.google.redirect_urls);
  }
  
  console.log('\n2️⃣ Required Google OAuth Settings:');
  console.log('   Client ID should be: 779616004238-fa8cfiph1lr2ipp55els0t6dvj8c2a2k.apps.googleusercontent.com');
  console.log('   Redirect URI should include: https://czkkzstoejzcejearcth.supabase.co/auth/v1/callback');
  
  console.log('\n3️⃣ Action Required:');
  console.log('   Go to Google Cloud Console and verify:');
  console.log('   - OAuth consent screen is configured');
  console.log('   - Redirect URIs include Supabase callback URL');
  console.log('   - Client ID matches exactly');
});
