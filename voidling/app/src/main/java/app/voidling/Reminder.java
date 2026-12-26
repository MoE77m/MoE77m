package app.voidling;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import org.json.JSONException;
import org.json.JSONObject;

/** Plant höchstens zwei Hinweise: ein Bedürfnis und das Ende der Fokuszeit. Zeiten berechnet core.js. */
public class Reminder extends BroadcastReceiver {
    private static final String[] KINDS = {"need", "focus"};

    private static PendingIntent intent(Context c, int i) {
        return PendingIntent.getBroadcast(c, i, new Intent(c, Reminder.class).setAction("app.voidling." + KINDS[i]).putExtra("kind", i), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    private static JSONObject plan(Context c) {
        try { return new JSONObject(MainActivity.prefs(c).getString("plan", "{}")); } catch (JSONException e) { return new JSONObject(); }
    }
    static void schedule(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        JSONObject plan = plan(c);
        for (int i = 0; i < KINDS.length; i++) {
            JSONObject p = plan.optJSONObject(KINDS[i]);
            am.cancel(intent(c, i));
            if (p != null) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, p.optLong("at"), intent(c, i));
        }
    }
    static void cancel(Context c) {
        MainActivity.prefs(c).edit().remove("plan").apply();
        AlarmManager am = c.getSystemService(AlarmManager.class);
        for (int i = 0; i < KINDS.length; i++) am.cancel(intent(c, i));
        c.getSystemService(NotificationManager.class).cancelAll();
    }

    @Override public void onReceive(Context c, Intent in) {
        int i = in.getIntExtra("kind", -1);
        if (i < 0) { schedule(c); return; } // Neustart oder App-Update
        JSONObject plan = plan(c), p = plan.optJSONObject(KINDS[i]);
        if (p == null) return;
        plan.remove(KINDS[i]);
        MainActivity.prefs(c).edit().putString("plan", plan.toString()).apply();
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("pet", c.getString(R.string.channel), NotificationManager.IMPORTANCE_DEFAULT));
        nm.notify(i, new Notification.Builder(c, "pet").setSmallIcon(R.drawable.ic_note).setColor(0xFF9B6BFF)
            .setContentTitle(p.optString("title")).setContentText(p.optString("text")).setStyle(new Notification.BigTextStyle().bigText(p.optString("text")))
            .setAutoCancel(true).setContentIntent(open(c)).build());
    }
    static PendingIntent open(Context c) {
        return PendingIntent.getActivity(c, 9, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
