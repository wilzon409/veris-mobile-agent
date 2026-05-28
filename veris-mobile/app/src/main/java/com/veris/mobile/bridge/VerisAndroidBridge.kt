package com.veris.mobile.bridge

import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.os.Handler
import android.os.Looper
import org.json.JSONObject
import org.json.JSONException
import java.util.UUID

class VerisAndroidBridge(private val webView: WebView) {

    @JavascriptInterface
    fun postMessage(json: String) {
        try {
            val command = JSONObject(json)
            val id = command.optString("id")
            val type = command.optString("type")
            val requiresApproval = command.optBoolean("requiresApproval")
            val createdAt = command.optString("createdAt")
            val payload = command.optJSONObject("payload")

            if (id.isEmpty() || type.isEmpty() || createdAt.isEmpty()) {
                sendErrorResource(id, "MALFORMED_COMMAND", "Command missing required fields.")
                return
            }

            // Security guard: Check payload for raw secrets
            if (payload != null) {
                val payloadString = payload.toString().lowercase()
                if (payloadString.contains("api_key") ||
                    payloadString.contains("sk-") ||
                    payloadString.contains("password") ||
                    payloadString.contains("token") ||
                    payloadString.contains("credential") ||
                    payloadString.contains("secret")) {
                    sendErrorResource(id, "SECURITY_BLOCKED", "Unsafe payload detected in native bridge.")
                    return
                }
            }

            when (type) {
                "GET_DEVICE_PROFILE" -> handleGetDeviceProfile(id)
                "GET_STORAGE_STATUS" -> handleGetStorageStatus(id)
                "GET_MODEL_STATUS" -> handleGetModelStatus(id)
                "WRITE_AUDIT_LOG" -> handleWriteAuditLog(id, payload)
                "GET_CAPABILITIES" -> handleGetCapabilities(id) // For initialization
                else -> sendErrorResource(id, "UNKNOWN_COMMAND", "Command type $type is not supported.")
            }

        } catch (e: JSONException) {
            sendErrorResource("unknown", "PARSE_ERROR", "Failed to parse command JSON.")
        }
    }

    private fun handleGetCapabilities(id: String) {
        val data = JSONObject().apply {
            put("hasNeuralProcessingUnit", false) // Placeholder until NPU checking is complete
            put("hasSecureEnclave", true)
            put("hasNativeMemoryDb", true)
            put("hasPhoneOps", false)
        }
        val responseData = JSONObject().apply {
             put("capabilities", data)
        }
        sendSuccess(id, responseData)
    }

    private fun handleGetDeviceProfile(id: String) {
        val data = JSONObject().apply {
            put("deviceType", "Android")
            put("modelName", android.os.Build.MODEL)
            put("osVersion", android.os.Build.VERSION.RELEASE)
        }
        sendSuccess(id, data)
    }

    private fun handleGetStorageStatus(id: String) {
        // Placeholder for native storage stat parsing
        val data = JSONObject().apply {
            put("type", "Native SQLite (Placeholder)")
            put("availableMegabytes", 512)
        }
        sendSuccess(id, data)
    }

    private fun handleGetModelStatus(id: String) {
        val data = JSONObject().apply {
            put("type", "Native ExecuTorch Placeholder")
            put("activeModel", "Llama-3-8B-Instruct (Quantized)")
        }
        sendSuccess(id, data)
    }

    private fun handleWriteAuditLog(id: String, payload: JSONObject?) {
        // Safe logging only
        val logEvent = payload?.optString("event") ?: "Unknown Event"
        android.util.Log.i("VerisNativeBridge", "Audit Log: $logEvent")
        
        sendSuccess(id, JSONObject().apply { put("success", true) })
    }

    private fun sendSuccess(id: String, data: JSONObject) {
        val response = JSONObject().apply {
            put("id", id)
            put("ok", true)
            put("data", data)
        }
        respondToWebView(response)
    }

    private fun sendErrorResource(id: String, code: String, safeMessage: String) {
        val errorNode = JSONObject().apply {
            put("code", code)
            put("safeMessage", safeMessage)
        }
        val response = JSONObject().apply {
            put("id", id)
            put("ok", false)
            put("error", errorNode)
        }
        respondToWebView(response)
    }

    private fun respondToWebView(response: JSONObject) {
        // Escape the json string to pass into evaluateJavascript safely
        val jsonString = response.toString()
            .replace("\\", "\\\\")
            .replace("\"", "\\\"")
            .replace("\'", "\\\'")

        val jsCall = "window.VerisNativeBridge.receiveResponse(\"$jsonString\")"

        // Ensure JS injected on main thread
        Handler(Looper.getMainLooper()).post {
            webView.evaluateJavascript(jsCall, null)
        }
    }
}
