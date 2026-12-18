import ActivityKit
import SwiftUI
import WidgetKit

/// The Live Activity on the Lock Screen and in the Dynamic Island.
/// The logger pushes a new ContentState about every 30 seconds while the bus is out.
/// Between pushes the countdown to the predicted arrival keeps running by itself.
struct BusLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: BusActivityAttributes.self) { context in
            BusLockScreenView(attributes: context.attributes, state: context.state, isStale: context.isStale)
                .activityBackgroundTint(Color(red: 0.07, green: 0.18, blue: 0.47))
                .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { context in
            let predicted = BusFormat.date(seconds: context.state.predicted)
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Label(context.attributes.stop, systemImage: "bus.fill")
                        .font(.caption)
                        .lineLimit(1)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    if let delta = BusFormat.delta(context.state.deltaMin) {
                        Text(delta).font(.caption.weight(.semibold))
                    }
                }
                DynamicIslandExpandedRegion(.center) {
                    Text(BusFormat.headline(status: context.state.status, predicted: predicted, basis: context.state.basis))
                        .font(.headline)
                        .lineLimit(1)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(context.state.place)
                            .font(.caption)
                            .lineLimit(1)
                        ProgressView(value: min(max(context.state.progress, 0), 1)).tint(.yellow)
                    }
                }
            } compactLeading: {
                Image(systemName: "bus.fill")
            } compactTrailing: {
                BusCountdown(status: context.state.status, predicted: predicted)
                    .frame(maxWidth: 48)
            } minimal: {
                Image(systemName: "bus.fill")
            }
        }
    }
}

/// A live countdown to the predicted arrival, or a few letters when there is none.
struct BusCountdown: View {
    let status: String
    let predicted: Date?

    var body: some View {
        if let predicted, BusFormat.countsDown(status: status, predicted: predicted) {
            Text(timerInterval: Date()...predicted, countsDown: true)
                .monospacedDigit()
                .multilineTextAlignment(.trailing)
        } else {
            Text(BusFormat.short(status: status))
        }
    }
}

struct BusLockScreenView: View {
    let attributes: BusActivityAttributes
    let state: BusActivityAttributes.ContentState
    let isStale: Bool

    var body: some View {
        let predicted = BusFormat.date(seconds: state.predicted)
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Label("\(attributes.route) to \(attributes.stop)", systemImage: "bus.fill")
                    .font(.subheadline)
                    .foregroundStyle(.white.opacity(0.8))
                    .lineLimit(1)
                Spacer()
                if let delta = BusFormat.delta(state.deltaMin) {
                    Text(delta)
                        .font(.caption.weight(.semibold))
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(Color.white.opacity(0.2), in: Capsule())
                }
            }
            HStack(alignment: .firstTextBaseline) {
                Text(BusFormat.headline(status: state.status, predicted: predicted, basis: state.basis))
                    .font(.title2.weight(.bold))
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                Spacer()
                if BusFormat.countsDown(status: state.status, predicted: predicted) {
                    BusCountdown(status: state.status, predicted: predicted)
                        .font(.title3)
                        .frame(maxWidth: 90, alignment: .trailing)
                }
            }
            Text(state.place)
                .font(.subheadline)
                .lineLimit(1)
            ProgressView(value: min(max(state.progress, 0), 1)).tint(.yellow)
            HStack {
                if let distance = BusFormat.distance(state.distanceM) { Text("\(distance) away") }
                Spacer()
                if let updated = BusFormat.date(seconds: state.updated) {
                    Text(isStale ? "no update since \(BusFormat.time(updated))" : "as of \(BusFormat.time(updated))")
                }
            }
            .font(.caption)
            .foregroundStyle(.white.opacity(0.75))
        }
        .padding()
        .foregroundStyle(.white)
    }
}
