package app.voidling;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.widget.RemoteViews;
import java.io.File;

/** Homescreen-Widget mit dem zuletzt gezeichneten Voidling. */
public class Widget extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

    static void refresh(Context c) {
        SharedPreferences p = MainActivity.prefs(c);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        v.setTextViewText(R.id.name, p.getString("wName", c.getString(R.string.app_name)));
        v.setTextViewText(R.id.text, p.getString("wText", c.getString(R.string.widget_empty)));
        Bitmap b = BitmapFactory.decodeFile(new File(c.getFilesDir(), "widget.png").getPath());
        if (b != null) v.setImageViewBitmap(R.id.pic, b);
        v.setOnClickPendingIntent(R.id.root, Reminder.open(c));
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, Widget.class), v);
    }
}
