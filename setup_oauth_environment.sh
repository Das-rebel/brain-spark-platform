#!/bin/bash

# Brain Spark Enhanced - OAuth Environment Setup
# =============================================

echo "🔐 Brain Spark Enhanced - OAuth Environment Setup"
echo "=================================================="
echo

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}📋 OAUTH SETUP REQUIREMENTS:${NC}"
echo "======================================"
echo
echo "1. Google Cloud Console access"
echo "2. GitHub Developer Settings access (optional)"
echo "3. Supabase dashboard access"
echo "4. Brain Spark Enhanced project ready"
echo

echo -e "${YELLOW}⚠️  BEFORE PROCEEDING:${NC}"
echo "==============================="
echo "- Ensure you have Google Cloud Console access"
echo "- Have GitHub account ready (if using GitHub OAuth)"
echo "- Supabase project is deployed and verified"
echo "- All enhanced components are in place"
echo

echo -e "${GREEN}🚀 OAUTH SETUP STEPS:${NC}"
echo "========================="
echo
echo "Step 1: Google OAuth Setup"
echo "  1.1 Go to: https://console.cloud.google.com/"
echo "  1.2 Create/select project"
echo "  1.3 APIs & Services → Credentials"
echo "  1.4 Create OAuth 2.0 Client ID"
echo "  1.5 Application type: Web application"
echo "  1.6 Name: Brain Spark Enhanced"
echo "  1.7 Redirect URI: https://srjirjaldpdvsafsuyves.supabase.co/auth/v1/callback"
echo "  1.8 Copy Client ID and Secret"
echo

echo "Step 2: Configure in Supabase"
echo "  2.1 Go to: https://supabase.com/dashboard/project/srjirjaldpdvsafsuyves"
echo "  2.2 Authentication → Providers"
echo "  2.3 Edit Google provider"
echo "  2.4 Enable and paste credentials"
echo "  2.5 Save changes"
echo

echo "Step 3: Test OAuth Login"
echo "  3.1 Start web platform: cd platforms/web && npm run dev"
echo "  3.2 Open: http://localhost:5173"
echo "  3.3 Test Google OAuth login"
echo "  3.4 Verify user creation in Supabase"
echo

echo -e "${BLUE}📁 ENVIRONMENT FILES TO UPDATE:${NC}"
echo "======================================="
echo "- platforms/web/.env.local (create if doesn't exist)"
echo "- Add OAuth configuration variables"
echo "- Verify Supabase project credentials"
echo

echo -e "${YELLOW}🔑 REQUIRED ENVIRONMENT VARIABLES:${NC}"
echo "============================================="
echo "VITE_SUPABASE_URL=https://srjirjaldpdvsafsuyves.supabase.co"
echo "VITE_SUPABASE_ANON_KEY=[your-anon-key]"
echo "VITE_TREEQUEST_ENABLED=true"
echo "VITE_AI_ANALYSIS_ENABLED=true"
echo "VITE_LEARNING_STREAKS_ENABLED=true"
echo "VITE_SMART_ACTIONABLES_ENABLED=true"
echo

echo -e "${GREEN}✅ SUCCESS INDICATORS:${NC}"
echo "============================"
echo "- Users can sign in with Google OAuth"
echo "- New users appear in Supabase Auth"
echo "- Users can access enhanced features"
echo "- Personal data is properly isolated"
echo "- Learning streaks and smart actionables work"
echo

echo "🎯 Ready to proceed with OAuth setup?"
echo "Follow the steps above to configure authentication."
echo
echo "🚀 After OAuth setup, we'll test enhanced features and launch to production!"
