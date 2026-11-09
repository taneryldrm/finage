import ExpoModulesCore
import Vision
import UIKit

public class FinageOcrModule: Module {
  public func definition() -> ModuleDefinition {
    Name("FinageOcr")

    AsyncFunction("recognize") { (uri: String, promise: Promise) in
      guard let url = URL(string: uri), let data = try? Data(contentsOf: url), let image = UIImage(data: data), let cg = image.cgImage else {
        promise.reject("E_IMAGE", "Görsel okunamadı")
        return
      }
      let request = VNRecognizeTextRequest { req, err in
        if let err = err { promise.reject("E_OCR", err.localizedDescription); return }
        let obs = (req.results as? [VNRecognizedTextObservation]) ?? []
        // Same as Android: rebuild physical rows. Observations whose vertical centres are within half a line height
        // of the row's first item belong to that row (label column + price column), ordered left to right.
        // Vision uses a bottom-left origin, so top-to-bottom is descending midY.
        let sorted = obs.sorted { $0.boundingBox.midY > $1.boundingBox.midY }
        var rows: [[VNRecognizedTextObservation]] = []
        for o in sorted {
          if let ref = rows.last?.first, abs(o.boundingBox.midY - ref.boundingBox.midY) < max(o.boundingBox.height, ref.boundingBox.height) / 2 {
            rows[rows.count - 1].append(o)
          } else {
            rows.append([o])
          }
        }
        let text = rows.map { row in
          row.sorted { $0.boundingBox.minX < $1.boundingBox.minX }.compactMap { $0.topCandidates(1).first?.string }.joined(separator: "  ")
        }.joined(separator: "\n")
        promise.resolve(text)
      }
      request.recognitionLevel = .accurate
      request.usesLanguageCorrection = false
      request.recognitionLanguages = ["tr-TR", "en-US"]
      let handler = VNImageRequestHandler(cgImage: cg, orientation: CGImagePropertyOrientation(image.imageOrientation), options: [:])
      DispatchQueue.global(qos: .userInitiated).async {
        do { try handler.perform([request]) } catch { promise.reject("E_OCR", error.localizedDescription) }
      }
    }
  }
}

extension CGImagePropertyOrientation {
  init(_ o: UIImage.Orientation) {
    switch o {
    case .up: self = .up
    case .down: self = .down
    case .left: self = .left
    case .right: self = .right
    case .upMirrored: self = .upMirrored
    case .downMirrored: self = .downMirrored
    case .leftMirrored: self = .leftMirrored
    case .rightMirrored: self = .rightMirrored
    @unknown default: self = .up
    }
  }
}
