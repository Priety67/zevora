package shop.zevoraclothes.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.View
import android.webkit.CookieManager
import android.webkit.GeolocationPermissions
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.TimeUnit
import kotlin.concurrent.thread

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var updateBar: LinearLayout
    private lateinit var updateLabel: TextView
    private var latestUpdateUrl = "https://update.zevoraclothes.shop"
    private val homeUrl = "https://zevoraclothes.shop"
    private val versionUrl = "https://zevoraclothes.shop/api/app-version"
    private val handler = Handler(Looper.getMainLooper())
    private val notifPoller = object : Runnable {
        override fun run() {
            thread { NotificationWorker.checkAndShow(this@MainActivity) }
            handler.postDelayed(this, 20_000L)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        NotificationWorker.ensureChannel(this)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.MATCH_PARENT
            )
        }

        // Persistent Update App Bar (visible only when a newer APK is available)
        updateBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(Color.parseColor("#15181C"))
            setPadding(36, 22, 28, 22)
            visibility = View.GONE
        }
        updateLabel = TextView(this).apply {
            text = "New Zevora App Update Available"
            setTextColor(Color.WHITE)
            textSize = 13f
            setTypeface(null, Typeface.BOLD)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val updateBtn = Button(this).apply {
            text = "Update App"
            setTextColor(Color.parseColor("#15181C"))
            setBackgroundColor(Color.WHITE)
            textSize = 12f
            isAllCaps = false
            setPadding(28, 8, 28, 8)
            setOnClickListener {
                startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(latestUpdateUrl)))
            }
        }
        updateBar.addView(updateLabel)
        updateBar.addView(updateBtn)

        webView = WebView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                0,
                1f
            )
        }

        root.addView(updateBar)
        root.addView(webView)
        setContentView(root)

        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(webView, true)

        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            cacheMode = WebSettings.LOAD_DEFAULT
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            userAgentString = "${userAgentString.replace("; wv", "")} ZevoraApp/${BuildConfig.VERSION_NAME}"
            setSupportMultipleWindows(false)
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onGeolocationPermissionsShowPrompt(
                origin: String?,
                callback: GeolocationPermissions.Callback?
            ) {
                callback?.invoke(origin, true, false)
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                val scheme = uri.scheme?.lowercase() ?: ""
                if (scheme in listOf("upi", "tez", "phonepe", "paytmmp", "credpay", "bhim", "intent", "tel", "mailto")) {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, uri))
                    } catch (_: Exception) {}
                    return true
                }
                val host = uri.host?.lowercase() ?: ""
                if (host.endsWith("zevoraclothes.shop") || host.contains("razorpay.com") || host.contains("supabase.co") || host.contains("accounts.google.com")) {
                    return false
                }
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, uri))
                } catch (_: Exception) {}
                return true
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                CookieManager.getInstance().flush()
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else finish()
            }
        })

        val openUrl = intent?.getStringExtra("open_url")
        webView.loadUrl(if (!openUrl.isNullOrBlank()) openUrl else homeUrl)
        requestAppPermissions()
        scheduleBackgroundNotifications()
        checkForAppUpdate()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        val openUrl = intent.getStringExtra("open_url")
        if (!openUrl.isNullOrBlank()) {
            webView.loadUrl(openUrl)
        }
    }

    override fun onResume() {
        super.onResume()
        handler.removeCallbacks(notifPoller)
        handler.post(notifPoller)
    }

    override fun onPause() {
        super.onPause()
        handler.removeCallbacks(notifPoller)
        CookieManager.getInstance().flush()
    }

    private fun scheduleBackgroundNotifications() {
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()
        val req = PeriodicWorkRequestBuilder<NotificationWorker>(15, TimeUnit.MINUTES)
            .setConstraints(constraints)
            .build()
        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "zevora_notif_worker",
            ExistingPeriodicWorkPolicy.KEEP,
            req
        )
    }

    private fun requestAppPermissions() {
        val needed = mutableListOf<String>()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.ACCESS_FINE_LOCATION)
        }
        if (needed.isNotEmpty()) {
            ActivityCompat.requestPermissions(this, needed.toTypedArray(), 101)
        }
    }

    private fun checkForAppUpdate() {
        thread {
            try {
                val conn = (URL("$versionUrl?t=${System.currentTimeMillis()}").openConnection() as HttpURLConnection).apply {
                    useCaches = false
                    setRequestProperty("Cache-Control", "no-cache")
                    connectTimeout = 5000
                    readTimeout = 5000
                }
                val text = conn.inputStream.bufferedReader().use { it.readText() }
                val json = JSONObject(text)
                val serverCode = json.optInt("versionCode", BuildConfig.VERSION_CODE)
                val serverName = json.optString("versionName", "")
                val updateUrl = json.optString("updateUrl", "https://update.zevoraclothes.shop")
                val notes = json.optString("notes", "A new version of Zevora is ready to install.")

                if (serverCode > BuildConfig.VERSION_CODE) {
                    latestUpdateUrl = updateUrl
                    runOnUiThread {
                        if (!isFinishing) {
                            updateLabel.text = "Update Available (v$serverName)"
                            updateBar.visibility = View.VISIBLE
                            AlertDialog.Builder(this)
                                .setTitle("Update Available ($serverName)")
                                .setMessage(notes)
                                .setPositiveButton("Update App") { _, _ ->
                                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(updateUrl)))
                                }
                                .setNegativeButton("Later", null)
                                .show()
                        }
                    }
                }
            } catch (_: Exception) {}
        }
    }
}
