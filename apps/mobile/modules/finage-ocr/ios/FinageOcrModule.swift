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
        // Sort top-to-bottom, then left-to-right, and merge observations that sit on the same line.
        let sorted = obs.sorted { a, b in
          abs(a.boundingBox.midY - b.boundingBox.midY) < 0.01 ? a.boundingBox.minX < b.boundingBox.minX : a.boundingBox.midY > b.boundingBox.midY
        }
        var lines: [String] = []
        var lastY: CGFloat = -1
        for o in sorted {
          guard let t = o.topCandidates(1).first?.string else { continue }
          if lastY >= 0 && abs(o.boundingBox.midY - lastY) < 0.01, let prev = lines.popLast() {
            lines.append(prev + "  " + t)
          } else {
            lines.append(t)
          }
          lastY = o.boundingBox.midY
        }
        promise.resolve(lines.joined(separator: "\n"))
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
