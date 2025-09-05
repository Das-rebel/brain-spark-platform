#!/usr/bin/env python3
"""
Visual Compliance Checker - Focused on Colors & Icons
Specific analysis for the visual issues reported by user
"""

import os
import re
import json
from datetime import datetime

class VisualComplianceChecker:
    """Focused checker for visual design compliance"""

    def __init__(self):
        self.project_root = "/Users/Subho/CascadeProjects/brain-spark-platform"
        self.android_dir = os.path.join(self.project_root, "platforms/android")
        self.reports_dir = os.path.join(self.project_root, "testing/enhanced_reports")

        os.makedirs(self.reports_dir, exist_ok=True)

    def check_visual_compliance(self):
        """Check visual compliance specifically for colors and icons"""
        print("🎨 Visual Compliance Checker - Colors & Icons Focus")
        print("=" * 60)

        # Check specific visual aspects
        analysis = {
            "color_implementation": self._check_color_implementation(),
            "icon_implementation": self._check_icon_implementation(),
            "theming_consistency": self._check_theming_consistency(),
            "material_design_usage": self._check_material_design_usage(),
            "visual_feedback": self._check_visual_feedback()
        }

        # Calculate visual compliance score
        score = self._calculate_visual_score(analysis)

        # Generate specific recommendations
        recommendations = self._generate_visual_recommendations(analysis)

        # Create report
        report = {
            "timestamp": datetime.now().isoformat(),
            "analysis_type": "Visual Compliance Check - Colors & Icons",
            "visual_compliance_score": score,
            "detailed_analysis": analysis,
            "specific_recommendations": recommendations,
            "implementation_status": self._assess_implementation_status(analysis)
        }

        # Save report
        report_path = os.path.join(self.reports_dir, "visual_compliance_report.json")
        with open(report_path, 'w') as f:
            json.dump(report, f, indent=2)

        self._print_visual_results(score, analysis, recommendations)
        return report

    def _check_color_implementation(self):
        """Check if BrainSpark colors are properly implemented"""
        results = {}

        # Check colors.xml for BrainSpark colors
        colors_xml_path = os.path.join(self.android_dir, "app/src/main/res/values/colors.xml")
        if os.path.exists(colors_xml_path):
            with open(colors_xml_path, 'r') as f:
                colors_content = f.read()

            brainspark_colors = [
                "brainspark_primary",
                "brainspark_accent",
                "brainspark_background",
                "brainspark_surface",
                "brainspark_navy",
                "brainspark_sage",
                "brainspark_seal",
                "brainspark_gold"
            ]

            results["colors_defined"] = all(color in colors_content for color in brainspark_colors)
            results["hex_values_present"] = len(re.findall(r'#FF[0-9A-Fa-f]{6}', colors_content)) >= 8
        else:
            results["colors_defined"] = False
            results["hex_values_present"] = False

        # Check if colors are used in themes
        themes_xml_path = os.path.join(self.android_dir, "app/src/main/res/values/themes.xml")
        if os.path.exists(themes_xml_path):
            with open(themes_xml_path, 'r') as f:
                themes_content = f.read()

            results["colors_used_in_theme"] = "brainspark_" in themes_content
            results["material_design_3"] = "Theme.Material3" in themes_content
        else:
            results["colors_used_in_theme"] = False
            results["material_design_3"] = False

        # Check if colors are used in Compose code
        compose_files = self._search_pattern_in_codebase(r"BrainSparkDesignSystem\.Colors\.")
        results["colors_used_in_compose"] = len(compose_files) > 0

        return results

    def _check_icon_implementation(self):
        """Check if platform icons are properly implemented"""
        results = {}

        # Check if platform icon files exist
        drawable_dir = os.path.join(self.android_dir, "app/src/main/res/drawable")
        platform_icons = [
            "ic_platform_twitter.xml",
            "ic_platform_github.xml",
            "ic_platform_medium.xml",
            "ic_platform_linkedin.xml",
            "ic_platform_instagram.xml",
            "ic_platform_youtube.xml"
        ]

        existing_icons = []
        if os.path.exists(drawable_dir):
            existing_icons = [f for f in os.listdir(drawable_dir) if f in platform_icons]

        results["platform_icons_exist"] = len(existing_icons) >= 4  # At least 4 major platforms
        results["icon_files_present"] = existing_icons

        # Check if icons are referenced in code
        icon_usage = self._search_pattern_in_codebase(r"ic_platform_|painterResource.*platform")
        results["icons_used_in_code"] = len(icon_usage) > 0

        # Check navigation icon usage
        nav_icon_usage = self._search_pattern_in_codebase(r"Icons\.Default\.|Icons\.Filled\.")
        results["default_icons_used"] = len(nav_icon_usage) > 0

        return results

    def _check_theming_consistency(self):
        """Check if theming is consistent across the app"""
        results = {}

        # Check MaterialTheme usage
        theme_usage = self._search_pattern_in_codebase(r"MaterialTheme")
        results["material_theme_used"] = len(theme_usage) > 0

        # Check color scheme usage
        color_scheme_usage = self._search_pattern_in_codebase(r"colorScheme|lightColorScheme|darkColorScheme")
        results["color_scheme_configured"] = len(color_scheme_usage) > 0

        # Check typography consistency
        typography_usage = self._search_pattern_in_codebase(r"MaterialTheme\.typography")
        results["typography_consistent"] = len(typography_usage) > 0

        return results

    def _check_material_design_usage(self):
        """Check Material Design component usage"""
        results = {}

        # Check Material Design 3 components
        md3_components = [
            r"Card.*MaterialTheme",
            r"Button.*MaterialTheme",
            r"TextField.*MaterialTheme",
            r"NavigationBar.*MaterialTheme"
        ]

        md3_usage = 0
        for pattern in md3_components:
            if self._search_pattern_in_codebase(pattern):
                md3_usage += 1

        results["material_design_3_components"] = md3_usage >= 2
        results["themed_components_count"] = md3_usage

        return results

    def _check_visual_feedback(self):
        """Check visual feedback implementation"""
        results = {}

        # Check button states
        button_states = self._search_pattern_in_codebase(r"ButtonDefaults\.buttonColors")
        results["button_states_defined"] = len(button_states) > 0

        # Check interaction feedback
        interaction_feedback = self._search_pattern_in_codebase(r"clickable|pressed|focused")
        results["interaction_feedback"] = len(interaction_feedback) > 0

        # Check loading states
        loading_states = self._search_pattern_in_codebase(r"CircularProgressIndicator|LinearProgressIndicator")
        results["loading_states"] = len(loading_states) > 0

        return results

    def _search_pattern_in_codebase(self, pattern):
        """Search for pattern in Kotlin files"""
        matches = []
        kotlin_dir = os.path.join(self.android_dir, "app/src/main/java")

        if os.path.exists(kotlin_dir):
            for root, dirs, files in os.walk(kotlin_dir):
                for file in files:
                    if file.endswith(('.kt', '.java')):
                        file_path = os.path.join(root, file)
                        try:
                            with open(file_path, 'r', encoding='utf-8') as f:
                                content = f.read()
                                if re.search(pattern, content, re.IGNORECASE | re.MULTILINE):
                                    matches.append(file_path)
                        except Exception:
                            pass

        return matches

    def _calculate_visual_score(self, analysis):
        """Calculate visual compliance score"""
        score = 0
        max_score = 0

        # Color implementation (30 points)
        color_score = 0
        if analysis["color_implementation"]["colors_defined"]: color_score += 10
        if analysis["color_implementation"]["hex_values_present"]: color_score += 5
        if analysis["color_implementation"]["colors_used_in_theme"]: color_score += 10
        if analysis["color_implementation"]["material_design_3"]: color_score += 5
        if analysis["color_implementation"]["colors_used_in_compose"]: color_score += 5
        score += color_score
        max_score += 35

        # Icon implementation (25 points)
        icon_score = 0
        if analysis["icon_implementation"]["platform_icons_exist"]: icon_score += 15
        if analysis["icon_implementation"]["icons_used_in_code"]: icon_score += 10
        score += icon_score
        max_score += 25

        # Theming consistency (20 points)
        theme_score = 0
        if analysis["theming_consistency"]["material_theme_used"]: theme_score += 8
        if analysis["theming_consistency"]["color_scheme_configured"]: theme_score += 7
        if analysis["theming_consistency"]["typography_consistent"]: theme_score += 5
        score += theme_score
        max_score += 20

        # Material Design usage (15 points)
        md_score = 0
        if analysis["material_design_usage"]["material_design_3_components"]: md_score += 10
        md_score += min(analysis["material_design_usage"]["themed_components_count"] * 2, 5)
        score += md_score
        max_score += 15

        # Visual feedback (10 points)
        feedback_score = 0
        if analysis["visual_feedback"]["button_states_defined"]: feedback_score += 4
        if analysis["visual_feedback"]["interaction_feedback"]: feedback_score += 4
        if analysis["visual_feedback"]["loading_states"]: feedback_score += 2
        score += feedback_score
        max_score += 10

        return round((score / max_score) * 100, 1) if max_score > 0 else 0

    def _generate_visual_recommendations(self, analysis):
        """Generate specific visual recommendations"""
        recommendations = []

        # Color recommendations
        if not analysis["color_implementation"]["colors_defined"]:
            recommendations.append("🎨 CRITICAL: Define BrainSpark color palette in colors.xml")

        if not analysis["color_implementation"]["colors_used_in_theme"]:
            recommendations.append("🎨 CRITICAL: Apply BrainSpark colors in themes.xml")

        if not analysis["color_implementation"]["colors_used_in_compose"]:
            recommendations.append("🎨 IMPORTANT: Use BrainSparkDesignSystem.Colors in Compose components")

        # Icon recommendations
        if not analysis["icon_implementation"]["platform_icons_exist"]:
            recommendations.append("🔗 CRITICAL: Create platform icon drawables (Twitter, GitHub, etc.)")

        if not analysis["icon_implementation"]["icons_used_in_code"]:
            recommendations.append("🔗 IMPORTANT: Replace default icons with platform-specific icons")

        # Theming recommendations
        if not analysis["theming_consistency"]["material_theme_used"]:
            recommendations.append("🎨 CRITICAL: Wrap app in MaterialTheme with BrainSpark color scheme")

        if not analysis["theming_consistency"]["color_scheme_configured"]:
            recommendations.append("🎨 IMPORTANT: Configure lightColorScheme and darkColorScheme")

        # Material Design recommendations
        if not analysis["material_design_usage"]["material_design_3_components"]:
            recommendations.append("📱 IMPORTANT: Use Material Design 3 components with proper theming")

        return recommendations

    def _assess_implementation_status(self, analysis):
        """Assess overall implementation status"""
        critical_issues = 0
        major_issues = 0

        # Count critical issues
        if not analysis["color_implementation"]["colors_defined"]: critical_issues += 1
        if not analysis["color_implementation"]["colors_used_in_theme"]: critical_issues += 1
        if not analysis["theming_consistency"]["material_theme_used"]: critical_issues += 1
        if not analysis["icon_implementation"]["platform_icons_exist"]: critical_issues += 1

        # Count major issues
        if not analysis["color_implementation"]["colors_used_in_compose"]: major_issues += 1
        if not analysis["icon_implementation"]["icons_used_in_code"]: major_issues += 1
        if not analysis["theming_consistency"]["color_scheme_configured"]: major_issues += 1

        if critical_issues > 0:
            return "needs_critical_fixes"
        elif major_issues > 0:
            return "needs_major_improvements"
        else:
            return "visually_compliant"

    def _print_visual_results(self, score, analysis, recommendations):
        """Print visual compliance results"""
        print("\n🎨 VISUAL COMPLIANCE ANALYSIS")
        print("=" * 40)
        print(f"🎯 Visual Score: {score}%")

        # Grade assessment
        if score >= 90:
            print("🏆 GRADE: A+ (Visually Excellent)")
        elif score >= 80:
            print("🏆 GRADE: A (Visually Strong)")
        elif score >= 70:
            print("🎯 GRADE: B+ (Good Visual Implementation)")
        elif score >= 60:
            print("🎯 GRADE: B (Average Visual Quality)")
        elif score >= 50:
            print("📈 GRADE: C+ (Needs Visual Improvements)")
        else:
            print("🚨 GRADE: F (Major Visual Issues)")

        print("\n📊 CATEGORY BREAKDOWN")
        print("=" * 25)

        print(f"🎨 Color Implementation: {'✅' if analysis['color_implementation']['colors_defined'] else '❌'} Colors defined")
        print(f"🎨 Theme Integration: {'✅' if analysis['color_implementation']['colors_used_in_theme'] else '❌'} Colors in theme")
        print(f"🎨 Compose Usage: {'✅' if analysis['color_implementation']['colors_used_in_compose'] else '❌'} Colors in Compose")
        print(f"🔗 Platform Icons: {'✅' if analysis['icon_implementation']['platform_icons_exist'] else '❌'} Icons exist ({len(analysis['icon_implementation']['icon_files_present'])} found)")
        print(f"🔗 Icon Usage: {'✅' if analysis['icon_implementation']['icons_used_in_code'] else '❌'} Icons used in code")
        print(f"📱 Material Theme: {'✅' if analysis['theming_consistency']['material_theme_used'] else '❌'} Theme applied")
        print(f"📱 Color Scheme: {'✅' if analysis['theming_consistency']['color_scheme_configured'] else '❌'} Scheme configured")

        print("\n🚨 CRITICAL ISSUES FOUND")
        critical_found = False

        if not analysis["color_implementation"]["colors_defined"]:
            print("  • ❌ BrainSpark colors not defined in colors.xml")
            critical_found = True

        if not analysis["color_implementation"]["colors_used_in_theme"]:
            print("  • ❌ BrainSpark colors not applied in themes")
            critical_found = True

        if not analysis["icon_implementation"]["platform_icons_exist"]:
            print("  • ❌ Platform icon drawables missing")
            critical_found = True

        if not analysis["theming_consistency"]["material_theme_used"]:
            print("  • ❌ MaterialTheme not properly configured")
            critical_found = True

        if not critical_found:
            print("  • ✅ No critical visual issues found")

        print("\n💡 RECOMMENDATIONS")
        print("=" * 18)
        for i, rec in enumerate(recommendations[:6], 1):
            print(f"  {i}. {rec}")

        print("\n📄 Report saved to: testing/enhanced_reports/visual_compliance_report.json")

def main():
    """Main execution"""
    checker = VisualComplianceChecker()
    checker.check_visual_compliance()

if __name__ == "__main__":
    main()
