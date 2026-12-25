package br.jarvis.hud;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Casca do HUD: WebView em tela cheia sobre o servidor local do Termux, com voz nativa. */
public class MainActivity extends Activity {
    private static final String BASE = "http://127.0.0.1:8765";
    private static final int PEDE_TUDO = 1, ARQUIVO = 2, PEDE_TERMUX = 3;

    private WebView web;
    private SpeechRecognizer rec;
    private TextToSpeech tts;
    private boolean ttsOk;
    private ValueCallback<Uri[]> escolha;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xFF040302);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setGeolocationEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Ponte(), "JarvisAndroid");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("127.0.0.1".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) semServidor();
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest p) {
                runOnUiThread(() -> {
                    if (!"127.0.0.1".equals(p.getOrigin().getHost())) { p.deny(); return; }
                    List<String> ok = new ArrayList<>();
                    for (String x : p.getResources()) {
                        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x) && tem(Manifest.permission.CAMERA)) ok.add(x);
                        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x) && tem(Manifest.permission.RECORD_AUDIO)) ok.add(x);
                    }
                    if (ok.isEmpty()) p.deny(); else p.grant(ok.toArray(new String[0]));
                });
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origem, GeolocationPermissions.Callback cb) {
                cb.invoke(origem, origem.startsWith(BASE), false);
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = cb;
                try {
                    startActivityForResult(params.createIntent(), ARQUIVO);
                } catch (Exception e) {
                    escolha = null;
                    return false;
                }
                return true;
            }
        });

        web.setDownloadListener((url, ua, disposicao, mime, tam) -> baixar(url, URLUtil.guessFileName(url, disposicao, mime)));

        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS) return;
            ttsOk = true;
            tts.setLanguage(new Locale("pt", "BR"));
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { js("window.JVNativo&&JVNativo.falou()"); }
                @Override public void onError(String id) { js("window.JVNativo&&JVNativo.falou()"); }
            });
        });

        requestPermissions(new String[]{Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO,
                Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION}, PEDE_TUDO);
        web.loadUrl(BASE + "/");
    }

    private boolean tem(String p) {
        return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED;
    }

    private void js(String codigo) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(codigo, null); });
    }

    private void aviso(String t) {
        runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_LONG).show());
    }

    private void semServidor() {
        String botao = "style='font:16px monospace;margin:8px;padding:12px 18px;background:#1a0f04;color:#FF9A2E;border:1px solid #FF9A2E'";
        String html = "<meta name=viewport content='width=device-width'><body style='background:#040302;color:#FFF6E2;font-family:monospace;text-align:center;padding-top:8vh'>"
                + "<h2 style='color:#FF9A2E;letter-spacing:.3em'>J.A.R.V.I.S.</h2><p>Servidor desligado. Inicie no Termux: <b>jarvis</b></p>"
                + "<button " + botao + " onclick='JarvisAndroid.iniciarTermux()'>INICIAR PELO APP</button>"
                + "<button " + botao + " onclick='JarvisAndroid.abrirTermux()'>ABRIR TERMUX</button>"
                + "<button " + botao + " onclick='JarvisAndroid.recarregar()'>TENTAR DE NOVO</button></body>";
        web.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
    }

    private void iniciarServidor() {
        if (!tem("com.termux.permission.RUN_COMMAND")) {
            requestPermissions(new String[]{"com.termux.permission.RUN_COMMAND"}, PEDE_TERMUX);
            return;
        }
        Intent i = new Intent("com.termux.RUN_COMMAND");
        i.setClassName("com.termux", "com.termux.app.RunCommandService");
        i.putExtra("com.termux.RUN_COMMAND_PATH", "/data/data/com.termux/files/usr/bin/bash");
        i.putExtra("com.termux.RUN_COMMAND_ARGUMENTS", new String[]{"/data/data/com.termux/files/home/jarvis/start.sh"});
        i.putExtra("com.termux.RUN_COMMAND_WORKDIR", "/data/data/com.termux/files/home/jarvis");
        i.putExtra("com.termux.RUN_COMMAND_BACKGROUND", true);
        try {
            startService(i);
            aviso("Pedido enviado ao Termux. Aguarde alguns segundos.");
            web.postDelayed(() -> web.loadUrl(BASE + "/"), 5000);
        } catch (Exception e) {
            aviso("O Termux recusou. Abra o Termux e digite: jarvis");
        }
    }

    /** Exportar backup: baixa com o cookie da sessao e grava em Downloads. */
    private void baixar(String url, String nome) {
        if (!url.startsWith(BASE + "/")) return;
        String cookie = CookieManager.getInstance().getCookie(url);
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                if (cookie != null) c.setRequestProperty("Cookie", cookie);
                if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
                OutputStream saida;
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, nome);
                    v.put(MediaStore.Downloads.MIME_TYPE, "application/zip");
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    saida = getContentResolver().openOutputStream(getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v));
                } else {
                    saida = new FileOutputStream(new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), nome));
                }
                try (InputStream in = c.getInputStream(); OutputStream out = saida) {
                    byte[] buf = new byte[8192];
                    int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                }
                aviso("Salvo em Downloads: " + nome);
            } catch (Exception e) {
                aviso("Falha ao salvar: " + e.getMessage());
            }
        }).start();
    }

    private void escutar() {
        if (!tem(Manifest.permission.RECORD_AUDIO)) { js("JVNativo.fim('permissao')"); return; }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { js("JVNativo.fim('indisponivel')"); return; }
        if (rec != null) rec.destroy();
        rec = SpeechRecognizer.createSpeechRecognizer(this);
        rec.setRecognitionListener(new RecognitionListener() {
            private void texto(Bundle b, boolean fim) {
                ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (l != null && !l.isEmpty()) js("window.JVNativo&&JVNativo.res(" + JSONObject.quote(l.get(0)) + "," + fim + ")");
            }
            @Override public void onResults(Bundle b) { texto(b, true); js("JVNativo.fim('')"); }
            @Override public void onPartialResults(Bundle b) { texto(b, false); }
            @Override public void onError(int e) {
                js("JVNativo.fim('" + (e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "permissao" : "nada") + "')");
            }
            @Override public void onReadyForSpeech(Bundle b) { }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float v) { }
            @Override public void onBufferReceived(byte[] b) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int t, Bundle b) { }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pt-BR");
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        rec.startListening(i);
    }

    /** Metodos chamados pela pagina (window.JarvisAndroid). */
    private class Ponte {
        @JavascriptInterface public void ouvir() { runOnUiThread(MainActivity.this::escutar); }
        @JavascriptInterface public void parar() { runOnUiThread(() -> { if (rec != null) rec.cancel(); }); }
        @JavascriptInterface public boolean temVoz() { return ttsOk; }
        @JavascriptInterface public void falar(String texto, float tom, float ritmo) {
            if (!ttsOk) { js("window.JVNativo&&JVNativo.falou()"); return; }
            tts.setPitch(tom);
            tts.setSpeechRate(ritmo);
            tts.speak(texto.length() > 3500 ? texto.substring(0, 3500) : texto, TextToSpeech.QUEUE_FLUSH, null, "jv");
        }
        @JavascriptInterface public void calar() { if (ttsOk) tts.stop(); }
        @JavascriptInterface public void iniciarTermux() { runOnUiThread(MainActivity.this::iniciarServidor); }
        @JavascriptInterface public void abrirTermux() {
            Intent i = getPackageManager().getLaunchIntentForPackage("com.termux");
            if (i != null) startActivity(i); else aviso("Termux nao instalado (use a versao do F-Droid).");
        }
        @JavascriptInterface public void recarregar() { runOnUiThread(() -> web.loadUrl(BASE + "/")); }
    }

    @Override
    public void onRequestPermissionsResult(int codigo, String[] p, int[] r) {
        if (codigo == PEDE_TERMUX && r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) iniciarServidor();
    }

    @Override
    protected void onActivityResult(int codigo, int resultado, Intent dados) {
        if (codigo == ARQUIVO && escolha != null) {
            escolha.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultado, dados));
            escolha = null;
        }
    }

    @Override
    public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (rec != null) rec.cancel();
        if (ttsOk) tts.stop();
        js("window.JVNativo&&JVNativo.fim('')");
    }

    @Override
    protected void onDestroy() {
        if (rec != null) rec.destroy();
        if (tts != null) tts.shutdown();
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        js("window.JV&&JV.fechaTeclado&&JV.fechaTeclado()");
        moveTaskToBack(true);
    }
}
