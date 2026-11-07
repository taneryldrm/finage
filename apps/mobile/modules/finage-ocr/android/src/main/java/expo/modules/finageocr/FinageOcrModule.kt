package expo.modules.finageocr

import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FinageOcrModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("FinageOcr")

    AsyncFunction("recognize") { uri: String, promise: Promise ->
      val context = appContext.reactContext ?: return@AsyncFunction promise.reject("E_CONTEXT", "No context", null)
      val image = try { InputImage.fromFilePath(context, Uri.parse(uri)) } catch (e: Exception) { return@AsyncFunction promise.reject("E_IMAGE", e.message, e) }
      TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
        .process(image)
        .addOnSuccessListener { result ->
          val lines = result.textBlocks.flatMap { it.lines }.sortedBy { it.boundingBox?.top ?: 0 }.map { it.text }
          promise.resolve(lines.joinToString("\n"))
        }
        .addOnFailureListener { e -> promise.reject("E_OCR", e.message, e) }
    }
  }
}
