package com.veris.mobile

import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import androidx.webkit.WebViewAssetLoader
import com.veris.mobile.workspace.WorkspaceInstaller
import com.veris.mobile.bridge.VerisAndroidBridge

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        WorkspaceInstaller.installIfNeeded(this)

        setContent {
            AndroidView(
                factory = { context ->
                    WebView(context).apply {
                        settings.javaScriptEnabled = true
                        
                        // Disable unnecessary permissions for safety
                        settings.allowFileAccess = false
                        settings.allowContentAccess = false
                        
                        // Add Javascript Interface
                        addJavascriptInterface(VerisAndroidBridge(this), "AndroidBridge")
                        addJavascriptInterface(com.veris.mobile.phoneops.PhoneOpsBridgeAdapter(), "PhoneOpsBridge")
                        
                        val assetLoader = WebViewAssetLoader.Builder()
                            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
                            .build()

                        webViewClient = object : WebViewClient() {
                            override fun shouldInterceptRequest(
                                view: WebView,
                                request: WebResourceRequest
                            ): WebResourceResponse? {
                                return assetLoader.shouldInterceptRequest(request.url)
                            }
                        }
                        
                        loadUrl("https://appassets.androidplatform.net/assets/web/index.html")
                    }
                },
                modifier = Modifier.fillMaxSize()
            )
        }
    }
}
