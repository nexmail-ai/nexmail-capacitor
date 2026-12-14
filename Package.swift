// swift-tools-version: 5.9
import PackageDescription

// Capacitor 9 apps build Capacitor from source: their `cap sync` points the
// capacitor-swift-pm dependency below at it.
let package = Package(
    name: "NexmailCapacitorPush",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "NexmailCapacitorPush", targets: ["NexmailPushPlugin", "NexmailPushLaunch"]),
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", from: "8.0.0"),
        .package(url: "https://github.com/nexmail-ai/nexmail-ios.git", from: "0.1.0"),
    ],
    targets: [
        .target(
            name: "NexmailPushPlugin",
            dependencies: [
                "NexmailPushLaunch",
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm"),
                .product(name: "NexmailPush", package: "nexmail-ios"),
            ],
            path: "ios/Sources/NexmailPushPlugin"
        ),
        .target(name: "NexmailPushLaunch", path: "ios/Sources/NexmailPushLaunch"),
    ]
)
