package com.adonis4u.dantecomedyworld;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Il gioco a tutto schermo. Le pagine arrivano solo dai file dell'app: niente Internet. */
public class MainActivity extends Activity {
    // Dominio riservato da Google alle risorse dentro le app: serve per avere un'origine sicura e salvataggi stabili.
    private static final String CASA = "appassets.androidplatform.net";
    private WebView web;

    /** Quello che il gioco può chiedere al telefono. */
    private class Ponte {
        @JavascriptInterface public void esci() { runOnUiThread(() -> finishAndRemoveTask()); }
        @JavascriptInterface public boolean fisso() { return true; }
    }

    private static WebResourceResponse vuoto() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Assente", null, new ByteArrayInputStream(new byte[0]));
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle stato) {
        super.onCreate(stato);
        Window f = getWindow();
        f.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = f.getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            f.setAttributes(p);
        }
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Ponte(), "DCWApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (CASA.equals(u.getHost()) && "/index.html".equals(u.getPath())) {
                    try { return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html")); } catch (IOException e) { return vuoto(); }
                }
                return vuoto();
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
        });
        setContentView(web);
        nascondiBarre();
        // Il tasto «indietro» mette in pausa invece di chiudere.
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::indietro);
        web.loadUrl("https://" + CASA + "/index.html");
        web.requestFocus();
    }

    private void indietro() { if (web != null) web.evaluateJavascript("window.DCWIndietro && DCWIndietro()", null); }

    @SuppressLint("GestureBackNavigation")
    @Override
    public void onBackPressed() { indietro(); }

    private void nascondiBarre() {
        Window f = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            f.setDecorFitsSystemWindows(false);
            WindowInsetsController c = f.getDecorView().getWindowInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            f.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override public void onWindowFocusChanged(boolean dentro) { super.onWindowFocusChanged(dentro); if (dentro) nascondiBarre(); }
    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); nascondiBarre(); }
    @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
}
