import SwiftUI

// Brain Spark Design System - Generated from shared design tokens
// Japanese stationery-inspired design tokens

extension Color {
    // Primary Colors
    static let brainSparkPrimary = Color(hex: "#e91e63")
    static let brainSparkSecondary = Color(hex: "#f8c8d4")
    
    // Japanese Colors
    static let sakura = Color(hex: "#E2A3A3")
    static let bamboo = Color(hex: "#568F56")
    static let gold = Color(hex: "#F0D175")
    static let washi = Color(hex: "#F7F3E9")
    static let ink = Color(hex: "#1A202C")
}

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3: // RGB (12-bit)
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6: // RGB (24-bit)
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8: // ARGB (32-bit)
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (1, 1, 1, 0)
        }

        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue:  Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

struct BrainSparkTokens {
    // Future iOS-specific design tokens
}
