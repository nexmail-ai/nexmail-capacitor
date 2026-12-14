import Capacitor
import Foundation
import NexmailPush

/// Passes calls between JavaScript and the iOS SDK. Capacitor calls from its own
/// thread; everything here moves to the main one, in order.
@objc(NexmailPushPlugin)
public final class NexmailPushPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NexmailPushPlugin"
    public let jsName = "NexmailPush"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "initialize", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "login", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "logout", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "identify", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "track", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestPermission", returnType: CAPPluginReturnPromise),
    ]

    /// Called from NexmailPushLaunch before JavaScript runs, so the tap that started the app
    /// waits for it.
    @objc static func launched() {
        MainActor.assumeIsolated { Nexmail.attach(picksUpToken: true) }
    }

    override public func load() {
        MainActor.assumeIsolated {
            // Capacitor has just made itself the one iOS gives taps to.
            Nexmail.attach()
            // Capacitor keeps a tap until JavaScript listens, also across a reload.
            Nexmail.onOpened { [weak self] notification in
                let data = (try? JSONSerialization.data(withJSONObject: notification.data)) ?? Data("{}".utf8)
                var tap: JSObject = ["data": String(decoding: data, as: UTF8.self)]
                tap["messageId"] = notification.messageId
                tap["url"] = notification.url
                self?.notifyListeners("opened", data: tap, retainUntilConsumed: true)
            }
        }
    }

    @objc func initialize(_ call: CAPPluginCall) {
        main(call) { [weak self] in
            Nexmail.onError = { self?.notifyListeners("error", data: Self.describe($0)) }
            Nexmail.initialize(
                appKey: call.getString("appKey") ?? "",
                clearsBadge: call.getBool("clearsBadge") ?? true
            )
        }
    }

    @objc func login(_ call: CAPPluginCall) {
        main(call) {
            Nexmail.login(
                userId: call.getString("userId") ?? "",
                signature: call.getString("signature"),
                email: call.getString("email")
            )
        }
    }

    @objc func logout(_ call: CAPPluginCall) {
        main(call) { Nexmail.logout() }
    }

    @objc func identify(_ call: CAPPluginCall) {
        main(call) {
            Nexmail.identify(
                firstName: call.getString("firstName"),
                lastName: call.getString("lastName"),
                properties: Self.properties(call)
            )
        }
    }

    @objc func track(_ call: CAPPluginCall) {
        main(call) {
            Nexmail.track(
                call.getString("name") ?? "",
                properties: Self.properties(call),
                value: call.getDouble("value")
            )
        }
    }

    @objc func requestPermission(_ call: CAPPluginCall) {
        Task { @MainActor in call.resolve(["allowed": await Nexmail.requestPermission()]) }
    }

    private func main(_ call: CAPPluginCall, _ run: @escaping @MainActor () -> Void) {
        DispatchQueue.main.async {
            MainActor.assumeIsolated(run)
            call.resolve()
        }
    }

    private static func properties(_ call: CAPPluginCall) -> [String: Any] {
        let json = Data((call.getString("properties") ?? "{}").utf8)
        return (try? JSONSerialization.jsonObject(with: json)) as? [String: Any] ?? [:]
    }

    private static func describe(_ error: NexmailError) -> JSObject {
        switch error {
        case .invalidAppKey: return ["code": "invalid_app_key"]
        case .secretKeyInApp: return ["code": "secret_key_in_app"]
        case .invalidUserId: return ["code": "invalid_user_id"]
        case .invalidSignature: return ["code": "invalid_signature"]
        case .invalidProperties: return ["code": "invalid_properties"]
        case .eventRefused(let name, let code): return ["code": "event_refused", "event": name, "reason": code]
        case .refused(let code): return ["code": "refused", "reason": code]
        case .noPushToken: return ["code": "no_push_token"]
        }
    }
}
