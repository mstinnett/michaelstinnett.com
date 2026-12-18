import ActivityKit
import Foundation

/// The Live Activity. The logger on the NAS starts and updates it by push:
/// `attributes` is sent once at the start, `ContentState` with every update.
/// The field names here must match `contentState()` in server/lib.js.
struct BusActivityAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        /// idle, waiting, enroute, arrived, passed, off
        var status: String
        /// "Between A and B" or "At A"
        var place: String
        var distanceM: Double?
        /// Predicted arrival at the stop, seconds since 1970.
        var predicted: Double?
        /// history, distance, usual, arrived
        var basis: String?
        /// Predicted minus usual arrival, in minutes. Negative is early.
        var deltaMin: Int?
        /// 0...1 along the route up to the stop.
        var progress: Double
        /// When the logger last read the tracker, seconds since 1970.
        var updated: Double?
    }

    var route: String
    var stop: String
}

/// One stop of a run. Times are milliseconds since 1970, as the logger sends them.
struct StopState: Codable, Hashable {
    var name: String
    var lat: Double?
    var lng: Double?
    var arrived: Double?
    var left: Double?
}

struct BusFix: Codable, Hashable {
    var lat: Double
    var lng: Double
    var kmh: Double
    var id: String
    var seen: Double
}

/// GET /state
struct BusState: Codable {
    var listed: Bool
    var status: String
    var updated: Double?
    var runId: String?
    var route: String?
    var stop: String?
    var targetIndex: Int?
    var stops: [StopState]?
    var bus: BusFix?
    var predicted: Double?
    var basis: String?
    var usual: Double?
    var deltaMin: Int?
    var samples: Int?
    var place: String?
    var distanceM: Double?
    var progress: Double?

    enum CodingKeys: String, CodingKey {
        case listed, status, updated, runId, route, stop, targetIndex, stops, bus
        case predicted, basis, usual, deltaMin, samples, distanceM, progress
        case place = "where"
    }

    var contentState: BusActivityAttributes.ContentState {
        .init(status: status, place: place ?? "", distanceM: distanceM,
              predicted: predicted.map { $0 / 1000 }, basis: basis, deltaMin: deltaMin,
              progress: progress ?? 0, updated: updated.map { $0 / 1000 })
    }
}

/// One finished run, from GET /history.
struct RunRecord: Codable, Identifiable, Hashable {
    var id: String
    var route: String
    var date: String
    var started: Double?
    var ended: Double?
    var targetIndex: Int
    var stops: [StopState]

    /// When the bus reached your stop on that run.
    var arrival: Date? {
        guard stops.indices.contains(targetIndex), let ms = stops[targetIndex].arrived else { return nil }
        return Date(timeIntervalSince1970: ms / 1000)
    }
}

struct HistoryResponse: Codable {
    var runs: [RunRecord]
}
