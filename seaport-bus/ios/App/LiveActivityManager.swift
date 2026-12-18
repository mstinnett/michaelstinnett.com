import ActivityKit
import Foundation

/// Hands this phone's Live Activity push tokens to the logger.
///  - the push-to-start token lets the logger start the Live Activity when the bus goes out,
///    with the app closed;
///  - each running Live Activity has its own token, which the logger uses to update and end it.
@MainActor
final class LiveActivityManager {
    static let shared = LiveActivityManager()
    private var started = false
    private var watching = Set<String>()
    private(set) var lastStartToken: String?

    private func hex(_ data: Data) -> String { data.map { String(format: "%02x", $0) }.joined() }

    func observe() {
        guard !started else { return }
        started = true
        Task {
            for await data in Activity<BusActivityAttributes>.pushToStartTokenUpdates {
                let token = hex(data)
                lastStartToken = token
                try? await API.register(kind: "start", token: token)
            }
        }
        Task {
            for await activity in Activity<BusActivityAttributes>.activityUpdates {
                watch(activity)
            }
        }
        for activity in Activity<BusActivityAttributes>.activities { watch(activity) }
    }

    private func watch(_ activity: Activity<BusActivityAttributes>) {
        guard !watching.contains(activity.id) else { return }
        watching.insert(activity.id)
        Task {
            for await data in activity.pushTokenUpdates {
                try? await API.register(kind: "activity", token: hex(data))
            }
        }
    }

    /// Sends the start token again, e.g. after the logger's address changed.
    func registerAgain() async {
        if let token = lastStartToken ?? Activity<BusActivityAttributes>.pushToStartToken.map(hex) {
            lastStartToken = token
            try? await API.register(kind: "start", token: token)
        }
    }

    var isRunning: Bool { !Activity<BusActivityAttributes>.activities.isEmpty }

    /// Starts one by hand from the app. The logger then keeps it up to date.
    func start(with state: BusState) throws {
        let attributes = BusActivityAttributes(route: state.route ?? "Seaport", stop: state.stop ?? "your stop")
        let content = ActivityContent(state: state.contentState, staleDate: Date().addingTimeInterval(300))
        let activity = try Activity.request(attributes: attributes, content: content, pushType: .token)
        watch(activity)
    }

    func endAll() async {
        for activity in Activity<BusActivityAttributes>.activities {
            await activity.end(nil, dismissalPolicy: .immediate)
        }
    }
}
