import SwiftUI
import WidgetKit

@main
struct SeaportBusWidgets: WidgetBundle {
    var body: some Widget {
        BusWidget()
        BusLiveActivity()
    }
}

// MARK: - Home and Lock Screen widget

struct BusEntry: TimelineEntry {
    let date: Date
    let state: BusState?
}

/// Asks the logger for its state. iOS decides how often a widget may reload, so during a run
/// the Live Activity is the live view and this widget is the glance for the rest of the day.
struct BusProvider: TimelineProvider {
    func placeholder(in context: Context) -> BusEntry {
        BusEntry(date: Date(), state: nil)
    }

    func getSnapshot(in context: Context, completion: @escaping (BusEntry) -> Void) {
        Task { completion(BusEntry(date: Date(), state: try? await API.state())) }
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<BusEntry>) -> Void) {
        Task {
            let state = try? await API.state()
            let minutes: Double = state?.listed == true ? 5 : 15
            completion(Timeline(entries: [BusEntry(date: Date(), state: state)], policy: .after(Date().addingTimeInterval(minutes * 60))))
        }
    }
}

struct BusWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "SeaportBusWidget", provider: BusProvider()) { entry in
            BusWidgetView(entry: entry)
                .containerBackground(for: .widget) { Color(red: 0.07, green: 0.18, blue: 0.47) }
        }
        .configurationDisplayName("Seaport Bus")
        .description("When the bus is due at your stop, and whether it is early or late.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryInline, .accessoryCircular])
    }
}

struct BusWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: BusEntry

    private var status: String { entry.state?.status ?? "idle" }
    private var predicted: Date? { BusFormat.date(ms: entry.state?.predicted) }
    private var headline: String {
        entry.state == nil ? "No data" : BusFormat.headline(status: status, predicted: predicted, basis: entry.state?.basis)
    }
    private var detail: String {
        guard let state = entry.state else { return "Open the app to set it up" }
        return state.listed ? (state.place ?? "") : "Not on the tracker now"
    }

    var body: some View {
        switch family {
        case .accessoryInline:
            Text("Bus: \(headline)")
        case .accessoryCircular:
            VStack(spacing: 0) {
                Image(systemName: "bus.fill")
                Text(predicted.map { BusFormat.time($0) } ?? BusFormat.short(status: status))
                    .font(.caption2)
                    .minimumScaleFactor(0.6)
            }
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 0) {
                Text("Seaport bus").font(.headline)
                Text(headline)
                Text(BusFormat.delta(entry.state?.deltaMin) ?? detail).foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        default:
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Label(entry.state?.stop ?? "Seaport bus", systemImage: "bus.fill")
                        .font(.caption)
                        .foregroundStyle(.white.opacity(0.8))
                    Spacer()
                    if family == .systemMedium, let delta = BusFormat.delta(entry.state?.deltaMin) {
                        Text(delta).font(.caption.weight(.semibold))
                    }
                }
                Spacer(minLength: 0)
                Text(headline)
                    .font(.title2.weight(.bold))
                    .minimumScaleFactor(0.6)
                    .lineLimit(1)
                if family == .systemSmall, let delta = BusFormat.delta(entry.state?.deltaMin) {
                    Text(delta).font(.caption.weight(.semibold))
                }
                Text(detail)
                    .font(.caption)
                    .lineLimit(2)
                if entry.state?.listed == true {
                    ProgressView(value: min(max(entry.state?.progress ?? 0, 0), 1)).tint(.yellow)
                }
                Text("as of \(BusFormat.time(BusFormat.date(ms: entry.state?.bus?.seen) ?? entry.date))")
                    .font(.caption2)
                    .foregroundStyle(.white.opacity(0.7))
            }
            .foregroundStyle(.white)
        }
    }
}
