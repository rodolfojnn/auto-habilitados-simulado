package br.com.simulado.cnh.brasil;

import com.android.installreferrer.api.InstallReferrerClient;
import com.android.installreferrer.api.InstallReferrerStateListener;
import com.android.installreferrer.api.ReferrerDetails;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Plugin mínimo que lê o referrer da Play Store (Install Referrer API).
 * Para remover: apagar este arquivo, a linha registerPlugin em MainActivity
 * e a dependência installreferrer em variables.gradle / app/build.gradle.
 */
@CapacitorPlugin(name = "PlayReferrer")
public class PlayReferrerPlugin extends Plugin {

    @PluginMethod
    public void getInstallReferrer(final PluginCall call) {
        final InstallReferrerClient client = InstallReferrerClient.newBuilder(getContext()).build();

        client.startConnection(new InstallReferrerStateListener() {
            @Override
            public void onInstallReferrerSetupFinished(int responseCode) {
                try {
                    if (responseCode == InstallReferrerClient.InstallReferrerResponse.OK) {
                        ReferrerDetails details = client.getInstallReferrer();

                        JSObject ret = new JSObject();
                        ret.put("referrer", details.getInstallReferrer());
                        ret.put("installBeginTimestampSeconds", details.getInstallBeginTimestampSeconds());
                        ret.put("referrerClickTimestampSeconds", details.getReferrerClickTimestampSeconds());
                        call.resolve(ret);
                    } else {
                        call.reject("Play Install Referrer indisponível. Código: " + responseCode, String.valueOf(responseCode));
                    }
                } catch (Exception e) {
                    call.reject("Falha ao ler o Install Referrer", e);
                } finally {
                    client.endConnection();
                }
            }

            @Override
            public void onInstallReferrerServiceDisconnected() {
                call.reject("Serviço do Install Referrer desconectado");
            }
        });
    }
}
