package com.veris.mobile.phoneops

import android.webkit.JavascriptInterface
import org.json.JSONArray

class PhoneOpsBridgeAdapter {
    
    @JavascriptInterface
    fun setObserveOnly(enabled: Boolean) {
        PhoneOpsSessionManager.instance.setObserveOnly(enabled)
    }
    
    @JavascriptInterface
    fun isObserveOnlyEnabled(): Boolean {
        return PhoneOpsSessionManager.instance.isObserveOnlyEnabled
    }
    
    @JavascriptInterface
    fun enableActionMode() {
        PhoneOpsSessionManager.instance.enableActionMode()
    }
    
    @JavascriptInterface
    fun disableActionMode() {
        PhoneOpsSessionManager.instance.disableActionMode("User disabled")
    }
    
    @JavascriptInterface
    fun isActionModeActive(): Boolean {
        return PhoneOpsSessionManager.instance.isActionModeValid()
    }
    
    @JavascriptInterface
    fun executeCommand(type: String, target: String, payload: String): Boolean {
        return PhoneOpsActionExecutor.instance.execute(type, target, payload)
    }
    
    @JavascriptInterface
    fun getActionLogs(): String {
        val logs = PhoneOpsEventStore.instance.getAuditLogs()
        return JSONArray(logs).toString()
    }
    
    @JavascriptInterface
    fun getRecentSummaries(): String {
        val summaries = PhoneOpsEventStore.instance.getSummaries()
        return JSONArray(summaries).toString()
    }
}
