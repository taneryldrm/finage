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
          // ML Kit returns blocks (often a label column and a price column). Rebuild physical rows: lines whose
          // vertical centres are within half a line height belong to the same row, ordered left to right.
          val lines = result.textBlocks.flatMap { it.lines }.filter { it.boundingBox != null }.sortedBy { it.boundingBox!!.centerY() }
          val rows = mutableListOf<MutableList<com.google.mlkit.vision.text.Text.Line>>()
          for (line in lines) {
            val box = line.boundingBox!!
            val row = rows.lastOrNull()
            val ref = row?.first()?.boundingBox
            if (row != null && ref != null && kotlin.math.abs(box.centerY() - ref.centerY()) < maxOf(box.height(), ref.height()) / 2) row.add(line)
            else rows.add(mutableListOf(line))
          }
          val text = rows.joinToString("\n") { r -> r.sortedBy { it.boundingBox!!.left }.joinToString("  ") { it.text } }
          promise.resolve(text)
        }
        .addOnFailureListener { e -> promise.reject("E_OCR", e.message, e) }
    }
  }
}
