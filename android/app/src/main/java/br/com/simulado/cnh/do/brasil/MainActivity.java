package br.com.simulado.cnh.brasil;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Plugin local (não vem de npm, então precisa ser registrado manualmente)
        registerPlugin(PlayReferrerPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
