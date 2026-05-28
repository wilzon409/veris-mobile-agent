package com.veris.mobile.phoneops

class PhoneOpsCommandValidator private constructor() {
    companion object {
        val instance = PhoneOpsCommandValidator()
    }

    fun validateCommand(type: String): Boolean {
        // Human Presence Gate
        if (!PhoneOpsSessionManager.instance.isActionModeValid()) {
            return false
        }
        
        // Disallow dangerous commands
        if (type == "PURCHASE" || type == "SEND_MESSAGE" || type == "ENTER_PASSWORD") {
            return false
        }
        
        return true
    }
}
