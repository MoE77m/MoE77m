package app.voidling;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;
import java.io.FileOutputStream;
import java.io.IOException;

/** Zeigt das Spiel aus assets/ und verbindet es mit Vibration, Speicher, Erinnerungen und Widget. */
public class MainActivity extends Activity {
    private WebView web;
    private String insets = "";

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("voidling", MODE_PRIVATE); }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B0618);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> !(web.getHitTestResult().getType() == WebView.HitTestResult.EDIT_TEXT_TYPE));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override public void onPageFinished(WebView v, String url) { js(insets); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { web = null; v.destroy(); recreate(); return true; }
        });
        setContentView(web);
        edgeToEdge();
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        web.loadUrl("file:///android_asset/index.html");
    }

    @SuppressWarnings("deprecation")
    private void edgeToEdge() {
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        else web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        web.setOnApplyWindowInsetsListener((v, in) -> {
            int top, bottom, keyboard = 0;
            if (Build.VERSION.SDK_INT >= 30) {
                Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                top = b.top; bottom = b.bottom; keyboard = in.getInsets(WindowInsets.Type.ime()).bottom;
            } else { top = in.getSystemWindowInsetTop(); bottom = in.getStableInsetBottom(); keyboard = Math.max(0, in.getSystemWindowInsetBottom() - bottom); }
            float d = getResources().getDisplayMetrics().density;
            insets = "(s=>{s.setProperty('--sat','" + (Math.round(top / d) + 8) + "px');s.setProperty('--sab','" + (Math.round(bottom / d) + 8) + "px');s.setProperty('--kb','" + Math.round(keyboard / d) + "px')})(document.documentElement.style);typeof Main!=='undefined'&&Main.size()";
            js(insets);
            return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : in.consumeSystemWindowInsets();
        });
    }

    private void js(String code) { if (web != null) web.evaluateJavascript(code, null); }
    private void back() { if (web != null) web.evaluateJavascript("typeof Main!=='undefined'&&Main.back()", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }
    /** Nur bis Android 12. Neuere Versionen nutzen den OnBackInvokedDispatcher aus onCreate. */
    @SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { back(); }

    @Override protected void onResume() {
        super.onResume();
        Reminder.cancel(this);
        if (web != null) { web.onResume(); js("typeof Main!=='undefined'&&Main.resume()"); }
    }
    @Override protected void onPause() { js("typeof Main!=='undefined'&&Main.pause()"); super.onPause(); }
    @Override protected void onStop() { super.onStop(); if (web != null) web.onPause(); }
    @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        if (results.length > 0 && results[0] != PackageManager.PERMISSION_GRANTED) js("typeof Main!=='undefined'&&Main.notifyDenied()");
    }

    /** Aus JavaScript erreichbar als window.Native. Läuft nicht auf dem UI-Thread. */
    private class Bridge {
        @JavascriptInterface public String load() { return prefs(MainActivity.this).getString("state", ""); }
        @JavascriptInterface public void save(String json) { prefs(MainActivity.this).edit().putString("state", json).apply(); }
        @JavascriptInterface public void haptic(String kind) {
            Vibrator v = getSystemService(Vibrator.class);
            if (v == null || !v.hasVibrator()) return;
            int ms = "heavy".equals(kind) ? 38 : "mid".equals(kind) ? 20 : 10, power = "heavy".equals(kind) ? 230 : "mid".equals(kind) ? 140 : 70;
            v.vibrate(VibrationEffect.createOneShot(ms, v.hasAmplitudeControl() ? power : VibrationEffect.DEFAULT_AMPLITUDE));
        }
        @JavascriptInterface public void askNotify() {
            if (Build.VERSION.SDK_INT >= 33) runOnUiThread(() -> {
                if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
            });
            else if (!getSystemService(NotificationManager.class).areNotificationsEnabled()) runOnUiThread(() -> js("Main.notifyDenied()"));
        }
        @JavascriptInterface public void plan(String json) {
            prefs(MainActivity.this).edit().putString("plan", json).apply();
            Reminder.schedule(MainActivity.this);
        }
        @JavascriptInterface public void widget(String png, String name, String text) {
            try (FileOutputStream out = openFileOutput("widget.png", MODE_PRIVATE)) { out.write(Base64.decode(png, Base64.DEFAULT)); } catch (IOException e) { return; }
            prefs(MainActivity.this).edit().putString("wName", name).putString("wText", text).apply();
            Widget.refresh(MainActivity.this);
        }
    }
}
