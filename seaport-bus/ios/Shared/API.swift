import Foundation

/// Settings shared by the app and its widget extension through the App Group.
enum AppSettings {
    static let group = "group.com.michaelstinnett.seaportbus"
    static var defaults: UserDefaults { UserDefaults(suiteName: group) ?? .standard }

    /// The logger on the NAS, e.g. https://nas.your-tailnet.ts.net:8443
    static var serverString: String {
        get { defaults.string(forKey: "server") ?? "" }
        set { defaults.set(newValue.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "server") }
    }
    static var token: String {
        get { defaults.string(forKey: "token") ?? "" }
        set { defaults.set(newValue.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "token") }
    }
    /// The school's tracker link, kept on this device only. The toolbar button opens it.
    static var trackerString: String {
        get { defaults.string(forKey: "tracker") ?? "" }
        set { defaults.set(newValue.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "tracker") }
    }
    static var trackerURL: URL? { trackerString.isEmpty ? nil : URL(string: trackerString) }

    /// An Xcode build talks to Apple's development push service, TestFlight and App Store builds to production.
    static var pushEnvironment: String {
        #if DEBUG
        return "development"
        #else
        return "production"
        #endif
    }
}

enum APIError: LocalizedError {
    case notConfigured
    case http(Int)

    var errorDescription: String? {
        switch self {
        case .notConfigured: return "Set the logger's address in Settings."
        case .http(let code): return "The logger answered \(code)."
        }
    }
}

enum API {
    private static func request(_ path: String, method: String = "GET", json: [String: String]? = nil) async throws -> Data {
        var base = AppSettings.serverString
        while base.hasSuffix("/") { base.removeLast() }
        guard !base.isEmpty, let url = URL(string: base + path) else { throw APIError.notConfigured }
        var request = URLRequest(url: url, timeoutInterval: 10)
        request.httpMethod = method
        request.cachePolicy = .reloadIgnoringLocalCacheData
        if !AppSettings.token.isEmpty { request.setValue("Bearer \(AppSettings.token)", forHTTPHeaderField: "Authorization") }
        if let json {
            request.httpBody = try JSONSerialization.data(withJSONObject: json)
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        let (data, response) = try await URLSession.shared.data(for: request)
        if let http = response as? HTTPURLResponse, http.statusCode != 200 { throw APIError.http(http.statusCode) }
        return data
    }

    static func state() async throws -> BusState {
        try JSONDecoder().decode(BusState.self, from: try await request("/state"))
    }

    static func history(limit: Int = 120) async throws -> [RunRecord] {
        try JSONDecoder().decode(HistoryResponse.self, from: try await request("/history?limit=\(limit)")).runs
    }

    /// kind: "start" (the push-to-start token) or "activity" (the token of one running Live Activity).
    static func register(kind: String, token: String) async throws {
        _ = try await request("/register", method: "POST", json: ["kind": kind, "token": token, "env": AppSettings.pushEnvironment])
    }
}
