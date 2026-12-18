import MapKit
import SwiftUI

struct NowView: View {
    @EnvironmentObject private var model: BusModel

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    if let state = model.state {
                        StatusCard(state: state)
                        if let stops = state.stops, !stops.isEmpty {
                            RouteMap(state: state)
                                .frame(height: 300)
                                .clipShape(RoundedRectangle(cornerRadius: 16))
                            StopList(state: state)
                        }
                    } else if let error = model.error {
                        ContentUnavailableView("Can't reach the logger", systemImage: "wifi.slash", description: Text(error))
                    } else {
                        ProgressView().frame(maxWidth: .infinity)
                    }
                    if model.state != nil, let error = model.error {
                        Text(error).font(.footnote).foregroundStyle(.secondary)
                    }
                }
                .padding()
            }
            .navigationTitle("Seaport Bus")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    if let url = AppSettings.trackerURL {
                        Link(destination: url) { Image(systemName: "safari") }
                            .accessibilityLabel("Open the tracker page")
                    }
                }
            }
            .refreshable { await model.refresh() }
        }
    }
}

/// The answer at a glance: when the bus is due, and whether that is early or late.
struct StatusCard: View {
    let state: BusState

    var body: some View {
        let predicted = BusFormat.date(ms: state.predicted)
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(state.listed ? "\(state.route ?? "Seaport") to \(state.stop ?? "your stop")" : "Seaport bus")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                Spacer()
                if let delta = BusFormat.delta(state.deltaMin) {
                    Text(delta)
                        .font(.caption.weight(.semibold))
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background((state.deltaMin ?? 0) > 2 ? Color.orange.opacity(0.25) : Color.green.opacity(0.25), in: Capsule())
                }
            }
            HStack(alignment: .firstTextBaseline) {
                Text(BusFormat.headline(status: state.status, predicted: predicted, basis: state.basis))
                    .font(.largeTitle.weight(.bold))
                Spacer()
                if let predicted, BusFormat.countsDown(status: state.status, predicted: predicted) {
                    Text(timerInterval: Date()...predicted, countsDown: true)
                        .font(.title2.monospacedDigit())
                        .foregroundStyle(.secondary)
                        .multilineTextAlignment(.trailing)
                }
            }
            if state.listed {
                Text(state.place ?? "")
                    .font(.headline)
                ProgressView(value: min(max(state.progress ?? 0, 0), 1))
                HStack {
                    if let distance = BusFormat.distance(state.distanceM) { Text("\(distance) away") }
                    Spacer()
                    if let seen = BusFormat.date(ms: state.bus?.seen) { Text("as of \(BusFormat.time(seen))") }
                }
                .font(.footnote)
                .foregroundStyle(.secondary)
                Text(basisNote)
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            } else {
                Text("The tracker lists Seaport only while its bus is out.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
        .padding()
        .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 16))
    }

    private var basisNote: String {
        let usual = BusFormat.date(ms: state.usual).map { "Usually \(BusFormat.time($0))" }
        switch state.basis {
        case "history": return [usual, "from \(state.samples ?? 0) past runs"].compactMap { $0 }.joined(separator: ", ")
        case "distance": return "No history for this run yet: the time is a rough guess from distance."
        case "usual": return [usual, "the bus has not left yet"].compactMap { $0 }.joined(separator: ", ")
        case "arrived": return usual ?? "Arrived"
        default: return usual ?? ""
        }
    }
}

struct RouteMap: View {
    let state: BusState

    var body: some View {
        let stops: [(name: String, at: CLLocationCoordinate2D)] = (state.stops ?? []).compactMap { stop in
            guard let lat = stop.lat, let lng = stop.lng else { return nil }
            return (stop.name, CLLocationCoordinate2D(latitude: lat, longitude: lng))
        }
        Map {
            MapPolyline(coordinates: stops.map(\.at))
                .stroke(.blue.opacity(0.5), lineWidth: 4)
            ForEach(Array(stops.enumerated()), id: \.offset) { index, stop in
                Annotation(stop.name, coordinate: stop.at) {
                    Circle()
                        .fill(index == state.targetIndex ? Color.yellow : Color.white)
                        .frame(width: index == state.targetIndex ? 18 : 11, height: index == state.targetIndex ? 18 : 11)
                        .overlay(Circle().stroke(Color.blue, lineWidth: 2))
                }
            }
            if let bus = state.bus {
                Annotation("Bus \(bus.id)", coordinate: CLLocationCoordinate2D(latitude: bus.lat, longitude: bus.lng)) {
                    Image(systemName: "bus.fill")
                        .font(.footnote)
                        .foregroundStyle(.white)
                        .padding(7)
                        .background(Color.blue, in: Circle())
                }
            }
        }
    }
}

/// Each stop of this run, with the time the bus reached and left it.
struct StopList: View {
    let state: BusState

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            ForEach(Array((state.stops ?? []).enumerated()), id: \.offset) { index, stop in
                HStack {
                    Image(systemName: stop.arrived != nil ? "checkmark.circle.fill" : "circle")
                        .foregroundStyle(index == state.targetIndex ? Color.yellow : Color.secondary)
                    Text(stop.name)
                        .fontWeight(index == state.targetIndex ? .semibold : .regular)
                    Spacer()
                    if let arrived = BusFormat.date(ms: stop.arrived) {
                        Text(times(arrived: arrived, left: BusFormat.date(ms: stop.left)))
                            .font(.subheadline.monospacedDigit())
                            .foregroundStyle(.secondary)
                    }
                }
            }
        }
        .padding()
        .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 16))
    }

    private func times(arrived: Date, left: Date?) -> String {
        guard let left, left.timeIntervalSince(arrived) >= 60 else { return BusFormat.time(arrived) }
        return "\(BusFormat.time(arrived)) – \(BusFormat.time(left))"
    }
}
