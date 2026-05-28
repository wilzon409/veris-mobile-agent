package com.veris.mobile.phoneops

import android.accessibilityservice.AccessibilityService
import android.view.accessibility.AccessibilityEvent
import android.util.Log

class VerisAccessibilityService : AccessibilityService() {
    companion object {
        private const val TAG = "VerisAccessibility"
        var instance: VerisAccessibilityService? = null
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        Log.i(TAG, "Veris Accessibility Service Connected")
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        if (!PhoneOpsSessionManager.instance.isObserveOnlyEnabled) return
        
        // Pass event to observer
        PhoneOpsObserver.instance.onEvent(event, rootInActiveWindow)
    }

    override fun onInterrupt() {
        Log.w(TAG, "Veris Accessibility Service Interrupted")
    }

    override fun onDestroy() {
        super.onDestroy()
        instance = null
        Log.i(TAG, "Veris Accessibility Service Destroyed")
    }
}
