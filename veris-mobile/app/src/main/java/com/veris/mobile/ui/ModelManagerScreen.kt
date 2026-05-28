package com.veris.mobile.ui

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.veris.mobile.llm.ModelImporter
import com.veris.mobile.llm.ModelInfo
import com.veris.mobile.llm.ModelRegistry

@Composable
fun ModelManagerScreen() {
    val context = LocalContext.current

    var models by remember {
        mutableStateOf(ModelRegistry.listModels(context))
    }

    var status by remember {
        mutableStateOf("Local model manager ready.")
    }

    val picker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri: Uri? ->
        if (uri == null) {
            status = "No model selected."
            return@rememberLauncherForActivityResult
        }

        try {
            val model = ModelImporter.importFromUri(context, uri)
            models = ModelRegistry.listModels(context)
            status = "Imported model: ${model.name}"
        } catch (e: Exception) {
            status = "Import failed: ${e.message}"
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "Local Models",
            style = MaterialTheme.typography.headlineSmall
        )

        Spacer(modifier = Modifier.height(12.dp))

        Button(
            onClick = {
                picker.launch(arrayOf("*/*")) // Allow file selection
            }
        ) {
            Text("Import GGUF Model")
        }

        Spacer(modifier = Modifier.height(12.dp))

        Text(status)

        Spacer(modifier = Modifier.height(16.dp))

        LazyColumn {
            items(models) { model ->
                ModelRow(
                    model = model,
                    onSelect = {
                        ModelRegistry.selectModel(context, model.id)
                        models = ModelRegistry.listModels(context)
                        status = "Selected model: ${model.name}"
                    }
                )
            }
        }
    }
}

@Composable
private fun ModelRow(
    model: ModelInfo,
    onSelect: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp)
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(
                text = if (model.selected) "✅ ${model.name}" else model.name,
                style = MaterialTheme.typography.titleMedium
            )

            Text("Format: ${model.format}")
            Text("Engine: ${model.engine}")
            Text("Installed: ${model.installed}")
            Text("Size: ${model.sizeBytes / 1024 / 1024} MB")

            Spacer(modifier = Modifier.height(8.dp))

            Button(onClick = onSelect) {
                Text("Select")
            }
        }
    }
}
