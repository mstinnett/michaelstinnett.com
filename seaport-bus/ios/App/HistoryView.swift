import SwiftUI

/// Past runs: when the bus reached your stop, and how that compares with its usual time.
struct HistoryView: View {
    @EnvironmentObject private var model: BusModel

    var body: some View {
        NavigationStack {
            List {
                if model.history.isEmpty {
                    ContentUnavailableView("No runs recorded yet", systemImage: "clock",
                                           description: Text("The logger files a run each time the bus has been out."))
                }
                ForEach(routes, id: \.self) { route in
                    Section {
                        ForEach(model.history.filter { $0.route == route }) { run in
                            HStack {
                                Text(run.date)
                                Spacer()
                                if let arrival = run.arrival {
                                    if let delta = delta(of: arrival, route: route) {
                                        Text(delta).font(.caption).foregroundStyle(.secondary)
                                    }
                                    Text(BusFormat.time(arrival)).monospacedDigit()
                                } else {
                                    Text("not seen at the stop").font(.caption).foregroundStyle(.secondary)
                                }
                            }
                        }
                    } header: {
                        Text(route)
                    } footer: {
                        if let usual = usual[route] {
                            Text("Usually \(clock(usual)), over \(model.history.filter { $0.route == route && $0.arrival != nil }.count) runs")
                        }
                    }
                }
            }
            .navigationTitle("History")
            .task { await model.loadHistory() }
            .refreshable { await model.loadHistory() }
        }
    }

    private var routes: [String] {
        Array(Set(model.history.map(\.route))).sorted()
    }

    private func secondsOfDay(_ date: Date) -> Double {
        date.timeIntervalSince(Calendar.current.startOfDay(for: date))
    }

    /// The median clock time of arrival per route, in seconds after midnight.
    private var usual: [String: Double] {
        var result: [String: Double] = [:]
        for route in routes {
            let times = model.history.filter { $0.route == route }.compactMap(\.arrival).map(secondsOfDay).sorted()
            guard !times.isEmpty else { continue }
            result[route] = times.count % 2 == 1 ? times[times.count / 2] : (times[times.count / 2 - 1] + times[times.count / 2]) / 2
        }
        return result
    }

    private func clock(_ seconds: Double) -> String {
        BusFormat.time(Calendar.current.startOfDay(for: Date()).addingTimeInterval(seconds))
    }

    private func delta(of arrival: Date, route: String) -> String? {
        guard let usual = usual[route] else { return nil }
        return BusFormat.delta(Int(((secondsOfDay(arrival) - usual) / 60).rounded()))
    }
}
