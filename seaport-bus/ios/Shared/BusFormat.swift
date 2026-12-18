import Foundation

/// The words that the app, the widget and the Live Activity share.
enum BusFormat {
    static func date(ms: Double?) -> Date? {
        guard let ms, ms > 0 else { return nil }
        return Date(timeIntervalSince1970: ms / 1000)
    }

    static func date(seconds: Double?) -> Date? {
        guard let seconds, seconds > 0 else { return nil }
        return Date(timeIntervalSince1970: seconds)
    }

    static func time(_ date: Date?) -> String {
        guard let date else { return "–" }
        return date.formatted(date: .omitted, time: .shortened)
    }

    /// "3 min late", "On time", "2 min early". Nil while there is no history to compare with.
    static func delta(_ minutes: Int?) -> String? {
        guard let minutes else { return nil }
        if minutes == 0 { return "On time" }
        return minutes > 0 ? "\(minutes) min late" : "\(-minutes) min early"
    }

    static func distance(_ meters: Double?) -> String? {
        guard let meters else { return nil }
        let formatter = MeasurementFormatter()
        formatter.unitOptions = .naturalScale
        formatter.numberFormatter.maximumFractionDigits = 1
        return formatter.string(from: Measurement(value: meters, unit: UnitLength.meters))
    }

    /// The main line. A time "by distance" is only a rough guess, and says so.
    static func headline(status: String, predicted: Date?, basis: String?) -> String {
        switch status {
        case "idle": return "Not running"
        case "waiting":
            if let predicted, basis != "distance" { return "Due \(time(predicted))" }
            return "Waiting to leave"
        case "enroute":
            guard let predicted else { return "On the way" }
            return (basis == "distance" ? "Roughly " : "Due ") + time(predicted)
        case "arrived": return "At the stop"
        case "passed": return "Left the stop"
        case "off": return "Off route"
        default: return status.capitalized
        }
    }

    /// A few letters for the Dynamic Island and the small widgets.
    static func short(status: String) -> String {
        switch status {
        case "idle": return "Off"
        case "waiting": return "Wait"
        case "enroute": return "Soon"
        case "arrived": return "Here"
        case "passed": return "Gone"
        default: return "–"
        }
    }

    /// True while a countdown to `predicted` makes sense.
    static func countsDown(status: String, predicted: Date?) -> Bool {
        guard let predicted else { return false }
        return (status == "enroute" || status == "waiting") && predicted > Date()
    }
}
