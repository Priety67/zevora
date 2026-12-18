package shop.zevoraclothes.app

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

class NotificationWorker(context: Context, params: WorkerParameters) : Worker(context, params) {

    override fun doWork(): Result {
        checkAndShow(applicationContext)
        return Result.success()
    }

    companion object {
        const val CHANNEL_ID = "zevora_updates"
        private const val HOME_URL = "https://zevoraclothes.shop"
        private const val NOTIF_URL = "https://zevoraclothes.shop/api/notifications/latest"

        fun ensureChannel(ctx: Context) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    "Zevora Alerts & Updates",
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "Order alerts, offers and app updates from Zevora"
                }
                val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                nm.createNotificationChannel(channel)
            }
        }

        fun checkAndShow(ctx: Context) {
            try {
                ensureChannel(ctx)
                val conn = (URL("$NOTIF_URL?t=${System.currentTimeMillis()}").openConnection() as HttpURLConnection).apply {
                    useCaches = false
                    setRequestProperty("Cache-Control", "no-cache")
                    connectTimeout = 6000
                    readTimeout = 6000
                }
                val text = conn.inputStream.bufferedReader().use { it.readText() }
                val root = JSONObject(text)
                val n = root.optJSONObject("notification") ?: return
                val id = n.optString("id", "")
                val title = n.optString("title", "Zevora")
                val body = n.optString("body", "")
                val rawLink = n.optString("link", "/")
                if (id.isBlank() || body.isBlank()) return

                val prefs = ctx.getSharedPreferences("zevora_prefs", Context.MODE_PRIVATE)
                val lastId = prefs.getString("last_notif_id", "")
                if (id == lastId) return
                prefs.edit().putString("last_notif_id", id).apply()

                val targetUrl = if (rawLink.startsWith("http")) rawLink else "$HOME_URL$rawLink"
                val tapIntent = if (targetUrl.startsWith("https://update.zevoraclothes.shop")) {
                    Intent(Intent.ACTION_VIEW, Uri.parse(targetUrl))
                } else {
                    Intent(ctx, MainActivity::class.java).apply {
                        flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
                        putExtra("open_url", targetUrl)
                    }
                }
                val pi = PendingIntent.getActivity(
                    ctx,
                    id.hashCode(),
                    tapIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )

                val notif = NotificationCompat.Builder(ctx, CHANNEL_ID)
                    .setSmallIcon(R.drawable.ic_notif_z)
                    .setContentTitle(title)
                    .setContentText(body)
                    .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setDefaults(NotificationCompat.DEFAULT_ALL)
                    .setAutoCancel(true)
                    .setContentIntent(pi)
                    .build()

                val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                nm.notify(id.hashCode(), notif)
            } catch (_: Exception) {}
        }
    }
}
