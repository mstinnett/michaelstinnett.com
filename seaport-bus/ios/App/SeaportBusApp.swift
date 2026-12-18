import SwiftUI
import WidgetKit

@main
struct SeaportBusApp: App {
    @StateObject private var model = BusModel()
    @Environment(\.scenePhase) private var scenePhase

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(model)
                .task {
                    LiveActivityManager.shared.observe()
                    model.startPolling()
                }
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active {
                model.startPolling()
            } else {
                model.stopPolling()
                WidgetCenter.shared.reloadAllTimelines()
            }
        }
    }
}

/// What the screens show: the logger's latest state and its history.
@MainActor
final class BusModel: ObservableObject {
    @Published var state: BusState?
    @Published var history: [RunRecord] = []
    @Published var error: String?
    private var poll: Task<Void, Never>?

    func refresh() async {
        do {
            state = try await API.state()
            error = nil
        } catch {
            self.error = error.localizedDescription
        }
    }

    func loadHistory() async {
        if let runs = try? await API.history() { history = runs }
    }

    /// While the app is open: every 15 s. The logger itself reads the tracker every 30 s during a run.
    func startPolling() {
        poll?.cancel()
        poll = Task { [weak self] in
            while !Task.isCancelled {
                await self?.refresh()
                try? await Task.sleep(for: .seconds(15))
            }
        }
    }

    func stopPolling() {
        poll?.cancel()
        poll = nil
    }
}

struct RootView: View {
    var body: some View {
        TabView {
            NowView().tabItem { Label("Now", systemImage: "bus.fill") }
            HistoryView().tabItem { Label("History", systemImage: "clock.arrow.circlepath") }
            SettingsView().tabItem { Label("Settings", systemImage: "gearshape") }
        }
    }
}
