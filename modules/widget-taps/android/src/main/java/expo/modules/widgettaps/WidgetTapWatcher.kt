package expo.modules.widgettaps

import android.content.Context
import android.content.SharedPreferences
import android.os.Bundle
import org.json.JSONObject

/**
 * expo-widgets stores each widget's props in its own SharedPreferences. A tap on a
 * widget button saves new props (with the tick) there, so a change that carries ticks
 * is a tap the app hasn't handled yet: pass it to the JS task.
 */
internal object WidgetTapWatcher {
  private const val WIDGETS_PREFERENCES = "expo.modules.widgets"
  private const val WATCHED_WIDGET = "TodayWidget"

  // SharedPreferences keeps listeners weakly: hold on to it for the life of the process.
  private var listener: SharedPreferences.OnSharedPreferenceChangeListener? = null

  fun propsKey(widgetName: String) = "__expo_widgets_${widgetName}_props"

  fun preferences(context: Context): SharedPreferences =
    context.applicationContext.getSharedPreferences(WIDGETS_PREFERENCES, Context.MODE_PRIVATE)

  fun start(context: Context) {
    if (listener != null) return
    val appContext = context.applicationContext
    val watched = propsKey(WATCHED_WIDGET)
    listener = SharedPreferences.OnSharedPreferenceChangeListener { prefs, key ->
      if (key == watched) ticksIn(prefs.getString(key, null))?.let { WidgetTapConsumer.runAll(appContext, it) }
    }
    preferences(appContext).registerOnSharedPreferenceChangeListener(listener)
  }

  /** The date and ticked habit ids in a widget's props, or null when nothing is ticked. */
  private fun ticksIn(json: String?): Bundle? {
    val props = runCatching { JSONObject(json ?: return null) }.getOrNull() ?: return null
    val checked = props.optJSONArray("checked") ?: return null
    if (checked.length() == 0) return null
    val ids = ArrayList((0 until checked.length()).map { checked.optString(it) })
    return Bundle().apply {
      putString("date", props.optString("date"))
      putStringArrayList("checked", ids)
    }
  }
}
