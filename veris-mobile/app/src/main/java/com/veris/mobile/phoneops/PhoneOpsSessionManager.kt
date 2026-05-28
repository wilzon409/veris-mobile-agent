package com.veris.mobile.phoneops

import android.os.Handler
import android.os.Looper
import android.util.Log

class PhoneOpsSessionManager private constructor() {
    companion object {
        val instance = PhoneOpsSessionManager()
        private const val TAG = "PhoneOpsSession"
        private const val ACTION_MODE_TIMEOUT_MS = 5 * 60 * 1000L // 5 minutes
    }

    var isObserveOnlyEnabled = false
        private set
        
    var isActionModeEnabled = false
        private set
        
    private var lastActionTime = 0L
    private val handler = Handler(Looper.getMainLooper())
    private var expireTask: Runnable? = null
    
    fun setObserveOnly(enabled: Boolean) {
        isObserveOnlyEnabled = enabled
        Log.i(TAG, "Observe Only Mode: $enabled")
        if (!enabled) {
            disableActionMode("Observation Paused")
        }
    }
    
    fun enableActionMode() {
        if (!isObserveOnlyEnabled) {
            Log.w(TAG, "Cannot enable Action Mode without Observation enabled.")
            return
        }
        isActionModeEnabled = true
        lastActionTime = System.currentTimeMillis()
        Log.i(TAG, "Action Mode Enabled")
        scheduleExpiration()
    }
    
    fun disableActionMode(reason: String) {
        if (isActionModeEnabled) {
            isActionModeEnabled = false
            Log.i(TAG, "Action Mode Disabled ($reason)")
            expireTask?.let { handler.removeCallbacks(it) }
        }
    }
    
    fun recordActivity() {
        if (isActionModeEnabled) {
            lastActionTime = System.currentTimeMillis()
            scheduleExpiration()
        }
    }
    
    private fun scheduleExpiration() {
        expireTask?.let { handler.removeCallbacks(it) }
        expireTask = Runnable {
            disableActionMode("Session Timeout")
        }
        handler.postDelayed(expireTask!!, ACTION_MODE_TIMEOUT_MS)
    }
    
    fun isActionModeValid(): Boolean {
        if (!isObserveOnlyEnabled || !isActionModeEnabled) return false
        val now = System.currentTimeMillis()
        if (now - lastActionTime > ACTION_MODE_TIMEOUT_MS) {
            disableActionMode("Session Timeout")
            return false
        }
        return true
    }
}
