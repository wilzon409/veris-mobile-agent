package com.veris.mobile.phoneops

class PhoneOpsPrivacyGuard private constructor() {
    companion object {
        val instance = PhoneOpsPrivacyGuard()
    }
    
    private val blockedPackages = setOf(
        "com.android.settings", // Need to allow if we are just learning the UI? Actually Phase 6 says allow safe UI actions, but no passwords/banking
        "com.chase.sig.android",
        "com.ofx.mobile"
    )
    
    fun isPackageBlocked(packageName: String): Boolean {
        return blockedPackages.contains(packageName)
    }
    
    fun scrub(snapshot: PhoneOpsNodeSnapshot): PhoneOpsNodeSnapshot {
        // Redact suspected password fields
        val isSecret = snapshot.className.contains("Password", ignoreCase = true) || snapshot.isEditable && snapshot.text.contains(Regex("[•*]"))
        
        val text = if (isSecret) "***" else snapshot.text
        
        val scrubbedChildren = snapshot.children.map { scrub(it) }
        return snapshot.copy(text = text, children = scrubbedChildren)
    }
}
