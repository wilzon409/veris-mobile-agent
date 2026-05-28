package com.veris.mobile.phoneops

import org.json.JSONArray
import org.json.JSONObject

data class PhoneOpsNodeSnapshot(
    val text: String,
    val className: String,
    val viewId: String,
    val isClickable: Boolean,
    val isScrollable: Boolean,
    val isEditable: Boolean,
    val children: List<PhoneOpsNodeSnapshot>
) {
    fun toJson(): JSONObject {
        val obj = JSONObject()
        obj.put("text", text)
        obj.put("className", className)
        obj.put("viewId", viewId)
        obj.put("isClickable", isClickable)
        obj.put("isScrollable", isScrollable)
        obj.put("isEditable", isEditable)
        val childrenArray = JSONArray()
        for (child in children) {
            childrenArray.put(child.toJson())
        }
        if (children.isNotEmpty()) {
            obj.put("children", childrenArray)
        }
        return obj
    }
}
