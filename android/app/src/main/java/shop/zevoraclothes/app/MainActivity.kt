package shop.zevoraclothes.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlertDialog
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.webkit.CookieManager
import android.webkit.GeolocationPermissions
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private val homeUrl = "https://zevoraclothes.shop"
    private val versionUrl = "https://zevoraclothes.shop/api/app-version"
    private val notifUrl = "https://zevoraclothes.shop/api/notifications/latest"
    private val channelId = "zevora_updates"
    private val handler = Handler(Looper.getMainLooper())
    private val notifPoller = object : Runnable {
        override fun run() {
            checkNativeNotifications()
            handler.postDelayed(this, 30_000L)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        createNotificationChannel()

        webView = WebView(this)
        setContentView(webView)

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
            userAgentString = "$userAgentString ZevoraApp/${BuildConfig.VERSION_NAME}"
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

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Zevora Alerts & Updates",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Order alerts, offers and app updates from Zevora"
            }
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.createNotificationChannel(channel)
        }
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

    private fun checkNativeNotifications() {
        thread {
            try {
                val conn = URL(notifUrl).openConnection() as HttpURLConnection
                conn.connectTimeout = 5000
                conn.readTimeout = 5000
                val text = conn.inputStream.bufferedReader().use { it.readText() }
                val root = JSONObject(text)
                val n = root.optJSONObject("notification") ?: return@thread
                val id = n.optString("id", "")
                val title = n.optString("title", "Zevora")
                val body = n.optString("body", "")
                val rawLink = n.optString("link", "/")
                if (id.isBlank() || body.isBlank()) return@thread

                val prefs = getSharedPreferences("zevora_prefs", Context.MODE_PRIVATE)
                val lastId = prefs.getString("last_notif_id", "")
                if (id == lastId) return@thread
                prefs.edit().putString("last_notif_id", id).apply()

                val targetUrl = if (rawLink.startsWith("http")) rawLink else "$homeUrl$rawLink"
                val tapIntent = if (targetUrl.startsWith("https://update.zevoraclothes.shop")) {
                    Intent(Intent.ACTION_VIEW, Uri.parse(targetUrl))
                } else {
                    Intent(this, MainActivity::class.java).apply {
                        flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
                        putExtra("open_url", targetUrl)
                    }
                }
                val pi = PendingIntent.getActivity(
                    this,
                    id.hashCode(),
                    tapIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )

                val notif = NotificationCompat.Builder(this, channelId)
                    .setSmallIcon(R.drawable.ic_notif_z)
                    .setContentTitle(title)
                    .setContentText(body)
                    .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setAutoCancel(true)
                    .setContentIntent(pi)
                    .build()

                val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                nm.notify(id.hashCode(), notif)
            } catch (_: Exception) {}
        }
    }

    private fun checkForAppUpdate() {
        thread {
            try {
                val conn = URL(versionUrl).openConnection() as HttpURLConnection
                conn.connectTimeout = 5000
                conn.readTimeout = 5000
                val text = conn.inputStream.bufferedReader().use { it.readText() }
                val json = JSONObject(text)
                val serverCode = json.optInt("versionCode", BuildConfig.VERSION_CODE)
                val serverName = json.optString("versionName", "")
                val updateUrl = json.optString("updateUrl", "https://update.zevoraclothes.shop")
                val notes = json.optString("notes", "A new version of Zevora is ready to install.")

                if (serverCode > BuildConfig.VERSION_CODE) {
                    runOnUiThread {
                        if (!isFinishing) {
                            AlertDialog.Builder(this)
                                .setTitle("Update Available ($serverName)")
                                .setMessage(notes)
                                .setPositiveButton("Update Now") { _, _ ->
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
