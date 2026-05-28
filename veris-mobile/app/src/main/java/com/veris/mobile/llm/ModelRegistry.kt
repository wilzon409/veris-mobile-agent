package com.veris.mobile.llm

import android.content.Context
import com.veris.mobile.workspace.AuditLogger
import com.veris.mobile.workspace.WorkspacePaths
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID

object ModelRegistry {

    fun listModels(context: Context): List<ModelInfo> {
        WorkspacePaths.ensureAll(context)

        val configFile = WorkspacePaths.modelsConfig(context)

        if (!configFile.exists()) {
            configFile.writeText("""{"models":[]}""")
        }

        val json = JSONObject(configFile.readText())
        val array = json.optJSONArray("models") ?: JSONArray()

        val models = mutableListOf<ModelInfo>()

        for (i in 0 until array.length()) {
            val item = array.getJSONObject(i)

            models.add(
                ModelInfo(
                    id = item.optString("id"),
                    name = item.optString("name"),
                    fileName = item.optString("fileName"),
                    absolutePath = item.optString("absolutePath"),
                    engine = item.optString("engine", "llama.cpp"),
                    format = item.optString("format", "gguf"),
                    sizeBytes = item.optLong("sizeBytes", 0L),
                    installed = File(item.optString("absolutePath")).exists(),
                    selected = item.optBoolean("selected", false)
                )
            )
        }

        return models
    }

    fun selectedModel(context: Context): ModelInfo? {
        return listModels(context).firstOrNull { it.selected && it.installed }
    }

    fun registerModel(context: Context, modelFile: File): ModelInfo {
        WorkspacePaths.ensureAll(context)

        val id = UUID.randomUUID().toString()

        val model = ModelInfo(
            id = id,
            name = modelFile.nameWithoutExtension,
            fileName = modelFile.name,
            absolutePath = modelFile.absolutePath,
            sizeBytes = modelFile.length(),
            selected = listModels(context).isEmpty()
        )

        val existing = listModels(context).toMutableList()
        existing.add(model)

        saveModels(context, existing)

        AuditLogger.log(
            context = context,
            type = "model_register",
            message = "Registered model ${model.name} at ${model.absolutePath}"
        )

        return model
    }

    fun selectModel(context: Context, modelId: String): Boolean {
        val updated = listModels(context).map { model ->
            model.copy(selected = model.id == modelId)
        }

        saveModels(context, updated)

        AuditLogger.log(
            context = context,
            type = "model_select",
            message = "Selected model id=$modelId"
        )

        return updated.any { it.id == modelId }
    }

    private fun saveModels(context: Context, models: List<ModelInfo>) {
        val array = JSONArray()

        models.forEach { model ->
            val item = JSONObject()
            item.put("id", model.id)
            item.put("name", model.name)
            item.put("fileName", model.fileName)
            item.put("absolutePath", model.absolutePath)
            item.put("engine", model.engine)
            item.put("format", model.format)
            item.put("sizeBytes", model.sizeBytes)
            item.put("selected", model.selected)
            array.put(item)
        }

        val root = JSONObject()
        root.put("models", array)

        WorkspacePaths.modelsConfig(context).writeText(root.toString(2))
    }
}
