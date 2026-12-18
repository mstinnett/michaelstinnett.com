import SwiftUI
import WidgetKit

struct SettingsView: View {
    @EnvironmentObject private var model: BusModel
    @State private var server = AppSettings.serverString
    @State private var token = AppSettings.token
    @State private var tracker = AppSettings.trackerString
    @State private var message = ""

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("https://nas.your-tailnet.ts.net:8443", text: $server)
                        .keyboardType(.URL)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    SecureField("Token (only if the logger has one)", text: $token)
                    Button("Save and test") { Task { await saveAndTest() } }
                } header: {
                    Text("Logger on the NAS")
                } footer: {
                    Text(message.isEmpty ? "Reachable only on your tailnet. Pushes to the Live Activity still arrive off it." : message)
                }

                Section {
                    TextField("The school's tracker link", text: $tracker)
                        .keyboardType(.URL)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .onSubmit { AppSettings.trackerString = tracker }
                } header: {
                    Text("Tracker page")
                } footer: {
                    Text("Kept on this phone only. The compass button on the Now tab opens it.")
                }

                Section {
                    Button("Start now") {
                        guard let state = model.state else { message = "No state from the logger yet."; return }
                        do {
                            try LiveActivityManager.shared.start(with: state)
                            message = "Live Activity started."
                        } catch {
                            message = "Could not start: \(error.localizedDescription)"
                        }
                    }
                    Button("End", role: .destructive) { Task { await LiveActivityManager.shared.endAll() } }
                } header: {
                    Text("Live Activity")
                } footer: {
                    Text("The logger starts it by itself when the bus goes out, and ends it 10 minutes after the bus has left your stop.")
                }
            }
            .navigationTitle("Settings")
        }
    }

    private func saveAndTest() async {
        AppSettings.serverString = server
        AppSettings.token = token
        AppSettings.trackerString = tracker
        await model.refresh()
        await LiveActivityManager.shared.registerAgain()
        WidgetCenter.shared.reloadAllTimelines()
        if let error = model.error {
            message = error
        } else if LiveActivityManager.shared.lastStartToken == nil {
            message = "Reached the logger. No push token from iOS yet: check that Live Activities are allowed for this app."
        } else {
            message = "Reached the logger, and this phone is registered for the Live Activity."
        }
    }
}
