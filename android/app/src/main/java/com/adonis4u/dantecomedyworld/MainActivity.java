package com.adonis4u.dantecomedyworld;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ComponentName;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;

/** Il gioco a tutto schermo. Le pagine arrivano solo dai file dell'app; in rete si va solo all'indirizzo dei salvataggi. */
public class MainActivity extends Activity {
    // Dominio riservato da Google alle risorse dentro le app: serve per avere un'origine sicura e salvataggi stabili.
    private static final String CASA = "appassets.androidplatform.net";
    private static final String SITO = "https://adonisgagliardi.com/dantecomedyworld/";
    private static final int SCEGLI = 11, SALVA = 12, VOCE = 13;
    private WebView web;
    private ValueCallback<Uri[]> attesaFile;
    private byte[] daSalvare;
    private PermissionRequest attesaVoce;

    /** Quello che il gioco può chiedere al telefono. */
    private class Ponte {
        @JavascriptInterface public void esci() { runOnUiThread(() -> finishAndRemoveTask()); }
        @JavascriptInterface public boolean fisso() { return true; }
        @JavascriptInterface public boolean rete() { return true; }
        @JavascriptInterface public void apri(String l) { if (l != null && l.startsWith(SITO)) runOnUiThread(() -> avvia(new Intent(Intent.ACTION_VIEW, Uri.parse(l)))); }
        @JavascriptInterface public void testo(String s) { runOnUiThread(() -> avvia(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, s), null))); }
        /** Cambia l'icona dell'app: ognuna è un ingresso diverso nel manifesto, se ne lascia acceso uno solo. */
        @JavascriptInterface public boolean icona(String id) {
            try {
                PackageManager pm = getPackageManager(); String base = MainActivity.class.getPackage().getName() + ".", scelta = base + (id == null || id.isEmpty() ? "MainActivity" : "Icona_" + id);
                ActivityInfo[] tutte = pm.getPackageInfo(getPackageName(), PackageManager.GET_ACTIVITIES | PackageManager.MATCH_DISABLED_COMPONENTS).activities;
                boolean c = false; for (ActivityInfo a : tutte) if (a.name.equals(scelta)) c = true; if (!c) return false;
                pm.setComponentEnabledSetting(new ComponentName(getPackageName(), scelta), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
                for (ActivityInfo a : tutte) if ((a.name.startsWith(base + "Icona_") || a.name.equals(base + "MainActivity")) && !a.name.equals(scelta)) pm.setComponentEnabledSetting(new ComponentName(getPackageName(), a.name), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
                return true;
            } catch (Exception e) { return false; }
        }
        /** Cartolina: si salva fra le immagini e si apre il menu Condividi. */
        @JavascriptInterface public boolean condividi(String dati, String nome, String frase) {
            if (Build.VERSION.SDK_INT < 29) { testo(frase); return true; }
            try {
                byte[] b = Base64.decode(dati, Base64.DEFAULT); ContentResolver r = getContentResolver(); ContentValues v = new ContentValues();
                v.put(MediaStore.Images.Media.DISPLAY_NAME, pulito(nome)); v.put(MediaStore.Images.Media.MIME_TYPE, "image/png"); v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Dante Comedy World");
                Uri u = r.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v); if (u == null) return false;
                try (OutputStream o = r.openOutputStream(u)) { if (o == null) return false; o.write(b); }
                Intent i = new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_TEXT, frase).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> avvia(Intent.createChooser(i, null))); return true;
            } catch (Exception e) { return false; }
        }
        /** Pacchetti e fogli di sprite: si sceglie dove salvarli. */
        @JavascriptInterface public void salvaFile(String dati, String nome, String tipo) {
            daSalvare = Base64.decode(dati, Base64.DEFAULT);
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/png".equals(tipo) ? "image/png" : "application/octet-stream").putExtra(Intent.EXTRA_TITLE, pulito(nome));
            runOnUiThread(() -> { try { startActivityForResult(i, SALVA); } catch (Exception e) { daSalvare = null; } });
        }
    }

    private static String pulito(String n) { String s = String.valueOf(n).replaceAll("[^A-Za-z0-9._-]", "-"); return s.length() > 80 ? s.substring(0, 80) : s; }
    private void avvia(Intent i) { try { startActivity(i); } catch (Exception e) { /* nessuna app adatta */ } }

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
                if (nostra(u)) {
                    try { return new WebResourceResponse("text/html", "utf-8", getAssets().open(u.getPath().substring(1))); } catch (IOException e) { return vuoto(); }
                }
                // Disegni che si caricano solo quando servono: quelli in comune fra le sale del museo, la super grafica, le copertine in più.
                if (CASA.equals(u.getHost()) && ("/museo-immagini.js".equals(u.getPath()) || "/super-grafica.js".equals(u.getPath()) || "/copertine.js".equals(u.getPath()) || "/tasti.js".equals(u.getPath()) || "/fogli.js".equals(u.getPath()) || "/cartone.js".equals(u.getPath()) || (u.getPath() != null && u.getPath().startsWith("/gi-") && u.getPath().endsWith(".js")) || "/personaggio.js".equals(u.getPath()) || "/personaggio30.js".equals(u.getPath()) || "/tre-dati.js".equals(u.getPath()) || "/tre-eroi.js".equals(u.getPath()) || "/tre-eroi-prima.js".equals(u.getPath()) || "/tre-prima-dati.js".equals(u.getPath()))) {
                    try { return new WebResourceResponse("text/javascript", "utf-8", getAssets().open(u.getPath().substring(1))); } catch (IOException e) { return vuoto(); }
                }
                // I disegni delle aperture a tutta pagina (0.1.29): ap-barca-a.webp e compagnia.
                if (CASA.equals(u.getHost()) && u.getPath() != null && u.getPath().matches("/ap-[a-z0-9-]+\\.webp")) {
                    try { return new WebResourceResponse("image/webp", null, getAssets().open(u.getPath().substring(1))); } catch (IOException e) { return vuoto(); }
                }
                // I film (0.1.26): film-fuga.mp4, film-finale.mp4. La pagina li legge interi e poi li guarda.
                if (CASA.equals(u.getHost()) && u.getPath() != null && u.getPath().matches("/film-[a-z]+\\.mp4")) {
                    try { return new WebResourceResponse("video/mp4", null, getAssets().open(u.getPath().substring(1))); } catch (IOException e) { return vuoto(); }
                }
                // Unica porta aperta: l'indirizzo dei salvataggi e dei pacchetti.
                if ("https".equals(u.getScheme()) && u.toString().startsWith(SITO + "api/")) return null;
                return vuoto();
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !nostra(r.getUrl()); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            // Laboratorio, «Le tue voci»: il microfono si chiede solo quando si preme Registra.
            @Override
            public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> {
                    boolean voce = false; for (String s : r.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(s)) voce = true;
                    if (!voce || !CASA.equals(r.getOrigin().getHost())) { r.deny(); return; }
                    if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) r.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE });
                    else { if (attesaVoce != null) attesaVoce.deny(); attesaVoce = r; requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, VOCE); }
                });
            }
            // «Carica un file»: pacchetti nel gioco, immagini nel gestore.
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (attesaFile != null) attesaFile.onReceiveValue(null);
                attesaFile = cb; boolean piu = p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE, img = false;
                if (p.getAcceptTypes() != null) for (String t : p.getAcceptTypes()) if (t != null && t.startsWith("image/")) img = true;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(img ? "image/*" : "*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, piu);
                try { startActivityForResult(i, SCEGLI); } catch (Exception e) { attesaFile = null; return false; }
                return true;
            }
        });
        setContentView(web);
        nascondiBarre();
        // Il tasto «indietro» mette in pausa invece di chiudere.
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::indietro);
        web.loadUrl("https://" + CASA + "/index.html");
        web.requestFocus();
    }

    private static boolean nostra(Uri u) { return CASA.equals(u.getHost()) && u.getPath() != null && u.getPath().matches("/(index|gestore|tre|tre-prima|museo-\\d{3,4})\\.html"); }

    @Override
    public void onRequestPermissionsResult(int cosa, String[] p, int[] esiti) {
        if (cosa != VOCE) { super.onRequestPermissionsResult(cosa, p, esiti); return; }
        if (attesaVoce == null) return;
        if (esiti.length > 0 && esiti[0] == PackageManager.PERMISSION_GRANTED) attesaVoce.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE }); else attesaVoce.deny();
        attesaVoce = null;
    }

    @Override
    protected void onActivityResult(int cosa, int esito, Intent d) {
        if (cosa == SCEGLI && attesaFile != null) {
            Uri[] u = null;
            if (esito == RESULT_OK && d != null) {
                if (d.getClipData() != null) { u = new Uri[d.getClipData().getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = d.getClipData().getItemAt(i).getUri(); }
                else if (d.getData() != null) u = new Uri[] { d.getData() };
            }
            attesaFile.onReceiveValue(u); attesaFile = null;
        } else if (cosa == SALVA) {
            if (esito == RESULT_OK && d != null && d.getData() != null && daSalvare != null) try (OutputStream o = getContentResolver().openOutputStream(d.getData())) { if (o != null) o.write(daSalvare); } catch (Exception e) { /* cartella non scrivibile */ }
            daSalvare = null;
        } else super.onActivityResult(cosa, esito, d);
    }

    /** Nel gestore e nel museo «indietro» torna al gioco; nel gioco mette in pausa. */
    private void indietro() { if (web == null) return; String u = web.getUrl(); if (u != null && (u.contains("/gestore.html") || u.contains("/museo-"))) web.loadUrl("https://" + CASA + "/index.html"); else web.evaluateJavascript("window.DCWIndietro && DCWIndietro()", null); }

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
