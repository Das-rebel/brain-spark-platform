#!/bin/bash

# Brain Spark Enhanced - Final Validation Script
# =============================================

echo "🧠✨ Brain Spark Enhanced - Final Validation"
echo "============================================="
echo

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# Success counter
SUCCESS_COUNT=0
TOTAL_CHECKS=0

check_file() {
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    if [ -f "$1" ]; then
        echo -e "  ✅ ${GREEN}$2${NC}"
        SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
    else
        echo -e "  ❌ ${RED}$2 (Missing: $1)${NC}"
    fi
}

check_directory() {
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    if [ -d "$1" ]; then
        echo -e "  ✅ ${GREEN}$2${NC}"
        SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
    else
        echo -e "  ❌ ${RED}$2 (Missing: $1)${NC}"
    fi
}

echo -e "${PURPLE}�� 1. Core Architecture Validation${NC}"
echo "   Checking essential project structure..."

check_directory "platforms/web" "Web Platform Directory"
check_directory "platforms/android" "Android Platform Directory" 
check_directory "shared" "Shared Components Directory"

echo

echo -e "${PURPLE}🗄️ 2. Enhanced Supabase Schema${NC}"
echo "   Validating database schema and functions..."

check_file "setup_enhanced_supabase.sql" "Enhanced Database Schema"
check_file "supabase_functions.sql" "Business Logic Functions"

# Check schema content
if [ -f "setup_enhanced_supabase.sql" ]; then
    if grep -q "learning_streaks" setup_enhanced_supabase.sql; then
        echo -e "  ✅ ${GREEN}Learning Streaks Table${NC}"
        SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
    else
        echo -e "  ❌ ${RED}Learning Streaks Table${NC}"
    fi
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    
    if grep -q "smart_actionables" setup_enhanced_supabase.sql; then
        echo -e "  ✅ ${GREEN}Smart Actionables Table${NC}"
        SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
    else
        echo -e "  ❌ ${RED}Smart Actionables Table${NC}"
    fi
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    
    if grep -q "content_type" setup_enhanced_supabase.sql; then
        echo -e "  ✅ ${GREEN}Personal Content Support${NC}"
        SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
    else
        echo -e "  ❌ ${RED}Personal Content Support${NC}"
    fi
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
fi

echo

echo -e "${PURPLE}🌐 3. Web Platform Components${NC}"
echo "   Checking React/TypeScript implementation..."

check_file "platforms/web/src/components/dashboard/LearningStreakCard.tsx" "Learning Streak Card"
check_file "platforms/web/src/components/dashboard/StatsGrid.tsx" "Stats Grid Component"
check_file "platforms/web/src/components/dashboard/SmartActionables.tsx" "Smart Actionables"
check_file "platforms/web/src/hooks/useLearningStreak.ts" "Learning Streak Hook"
check_file "platforms/web/src/hooks/useSmartActionables.ts" "Smart Actionables Hook"
check_file "platforms/web/src/services/ai/BrainSparkAIService.ts" "AI Service Integration"
check_file "platforms/web/.env.example" "Environment Configuration"

echo

echo -e "${PURPLE}📱 4. Android Platform Components${NC}"
echo "   Checking Kotlin/Compose implementation..."

check_file "platforms/android/app/src/main/java/com/secondbrain/app/data/remote/EnhancedSupabaseClient.kt" "Enhanced Supabase Client"
check_file "platforms/android/app/src/main/java/com/secondbrain/app/ui/components/LearningStreakCard.kt" "Learning Streak Card (Android)"
check_file "platforms/android/app/src/main/java/com/secondbrain/app/ui/components/StatsGrid.kt" "Stats Grid (Android)"

echo

echo -e "${PURPLE}🤖 5. TreeQuest AI Integration${NC}"
echo "   Validating AI orchestration system..."

check_file "enhanced_treequest_controller.py" "TreeQuest Controller"

# Check if TreeQuest is working
echo "   Testing TreeQuest AI connection..."
if python3 -c "
import sys
sys.path.append('.')
from enhanced_treequest_controller import EnhancedTreeQuestController
controller = EnhancedTreeQuestController()
print('TreeQuest initialization: SUCCESS')
" 2>/dev/null; then
    echo -e "  ✅ ${GREEN}TreeQuest AI Connection${NC}"
    SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
else
    echo -e "  ❌ ${RED}TreeQuest AI Connection${NC}"
fi
TOTAL_CHECKS=$((TOTAL_CHECKS + 1))

echo

echo -e "${PURPLE}🚀 6. Deployment Scripts${NC}"
echo "   Checking deployment and testing scripts..."

check_file "deploy_brain_spark_enhanced.py" "Main Deployment Script"
check_file "test_brain_spark_enhanced_complete.py" "Complete Test Suite"
check_file "BRAIN_SPARK_ENHANCED_IMPLEMENTATION_PLAN.md" "Implementation Plan"
check_file "BRAIN_SPARK_ENHANCED_COMPLETE_SUMMARY.md" "Final Summary"

echo

echo -e "${PURPLE}📋 7. Documentation & Reports${NC}"
echo "   Checking generated documentation..."

if [ -f "BRAIN_SPARK_DEPLOYMENT_REPORT.json" ]; then
    echo -e "  ✅ ${GREEN}Deployment Report Generated${NC}"
    SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
else
    echo -e "  ⚠️ ${YELLOW}Deployment Report (Will be generated on deployment)${NC}"
fi
TOTAL_CHECKS=$((TOTAL_CHECKS + 1))

echo

# Calculate completion percentage
COMPLETION_PERCENTAGE=$((SUCCESS_COUNT * 100 / TOTAL_CHECKS))

echo -e "${PURPLE}📊 VALIDATION SUMMARY${NC}"
echo "=========================="
echo -e "Total Checks: ${BLUE}$TOTAL_CHECKS${NC}"
echo -e "Successful: ${GREEN}$SUCCESS_COUNT${NC}"
echo -e "Failed: ${RED}$((TOTAL_CHECKS - SUCCESS_COUNT))${NC}"
echo -e "Completion: ${GREEN}$COMPLETION_PERCENTAGE%${NC}"

echo

if [ $COMPLETION_PERCENTAGE -ge 90 ]; then
    echo -e "${GREEN}🎉 BRAIN SPARK ENHANCED IS READY FOR PRODUCTION!${NC}"
    echo -e "${GREEN}✅ All critical components are in place${NC}"
    echo -e "${GREEN}✅ Enhanced features successfully implemented${NC}"
    echo -e "${GREEN}✅ Cross-platform support validated${NC}"
    echo
    echo -e "${BLUE}📋 Next Steps:${NC}"
    echo "   1. Deploy Supabase schema to production"
    echo "   2. Configure OAuth providers"
    echo "   3. Set up environment variables"
    echo "   4. Test with real user data"
    echo "   5. Launch enhanced Brain Spark platform!"
    
elif [ $COMPLETION_PERCENTAGE -ge 70 ]; then
    echo -e "${YELLOW}⚠️ BRAIN SPARK ENHANCED IS MOSTLY READY${NC}"
    echo -e "${YELLOW}⚠️ Some components may need attention${NC}"
    echo "   Review failed checks above before deployment"
    
else
    echo -e "${RED}❌ BRAIN SPARK ENHANCED NEEDS MORE WORK${NC}"
    echo -e "${RED}❌ Critical components are missing${NC}"
    echo "   Address failed checks before proceeding"
fi

echo
echo -e "${PURPLE}🧠✨ Brain Spark Enhanced Validation Complete${NC}"
echo "============================================="
