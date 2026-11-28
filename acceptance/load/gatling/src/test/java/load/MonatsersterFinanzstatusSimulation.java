package load;

import io.gatling.javaapi.core.ScenarioBuilder;
import io.gatling.javaapi.core.Session;
import io.gatling.javaapi.core.Simulation;
import io.gatling.javaapi.http.HttpProtocolBuilder;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import static io.gatling.javaapi.core.CoreDsl.StringBody;
import static io.gatling.javaapi.core.CoreDsl.constantConcurrentUsers;
import static io.gatling.javaapi.core.CoreDsl.details;
import static io.gatling.javaapi.core.CoreDsl.exec;
import static io.gatling.javaapi.core.CoreDsl.jsonPath;
import static io.gatling.javaapi.core.CoreDsl.listFeeder;
import static io.gatling.javaapi.core.CoreDsl.pause;
import static io.gatling.javaapi.core.CoreDsl.rampConcurrentUsers;
import static io.gatling.javaapi.core.CoreDsl.scenario;
import static io.gatling.javaapi.http.HttpDsl.http;
import static io.gatling.javaapi.http.HttpDsl.status;

/**
 * Lasttest „Monatserster Finanzstatus“ nach dem Steckbrief
 * load/monatserster-finanzstatus.load.yaml.
 *
 * <p>Ablauf je Nutzerin: POST /api/anmeldung -> GET /api/konten ->
 * GET /api/konten/{iban}/umsaetze. Jede Nutzerin meldet sich einmal an und
 * bleibt angemeldet (Gatling haelt die Cookies).
 *
 * <p>Geschlossenes Modell: 200 gleichzeitige Nutzerinnen, 30 s Anstieg,
 * 2 min halten, 1-2 s Denkzeit. Ziel: p95 <= 500 ms, hoechstens 0,5 % Fehler.
 */
public class MonatsersterFinanzstatusSimulation extends Simulation {

    private static final String BASIS_URL = Objects.requireNonNullElse(
            System.getenv("BANKING_URL"), "http://online-banking.online-banking:8080");

    /** PIN der Lastkunden ausschliesslich aus dem Zugang LASTTEST_PIN, ohne Vorgabe im Code. */
    private static final String PIN = pin();

    private static final int NUTZER = 200;

    private static String pin() {
        String wert = System.getenv("LASTTEST_PIN");
        if (wert == null || wert.isBlank()) {
            throw new IllegalStateException(
                    "Zugang LASTTEST_PIN fehlt (Einstellungen -> Zugaenge). Ohne PIN der Lastkunden kein Lasttest.");
        }
        return wert;
    }

    /** Testnutzer lasttest-001 bis lasttest-200 laut Steckbrief. */
    private static List<Map<String, Object>> nutzerListe() {
        List<Map<String, Object>> liste = new ArrayList<>(NUTZER);
        for (int i = 1; i <= NUTZER; i++) {
            Map<String, Object> zeile = new LinkedHashMap<>();
            zeile.put("kennung", String.format("lasttest-%03d", i));
            zeile.put("pin", PIN);
            liste.add(zeile);
        }
        return liste;
    }

    private final HttpProtocolBuilder httpProtokoll = http
            .baseUrl(BASIS_URL)
            .acceptHeader("application/json")
            .contentTypeHeader("application/json")
            .userAgentHeader("Gatling Lasttest Monatserster Finanzstatus")
            .disableCaching();

    private final ScenarioBuilder szenario = scenario("Monatserster Finanzstatus")
            .feed(listFeeder(nutzerListe()).circular())
            .exec(http("POST /api/anmeldung")
                    .post("/api/anmeldung")
                    .body(StringBody("{\"kennung\":\"#{kennung}\",\"pin\":\"#{pin}\"}"))
                    .check(status().is(200)))
            .pause(Duration.ofSeconds(1), Duration.ofSeconds(2))
            .exec(http("GET /api/konten")
                    .get("/api/konten")
                    .check(status().is(200))
                    .check(jsonPath("$.konten[?(@.art == 'Girokonto')].iban").findAll().saveAs("girokonten")))
            .exec((Session session) -> {
                List<String> girokonten = session.getList("girokonten");
                if (girokonten == null || girokonten.isEmpty()) {
                    return session.markAsFailed();
                }
                return session.set("iban", girokonten.get(0));
            })
            .pause(Duration.ofSeconds(1), Duration.ofSeconds(2))
            .exec(http("GET /api/konten/{iban}/umsaetze")
                    .get("/api/konten/#{iban}/umsaetze")
                    .check(status().is(200)));

    {
        setUp(
                szenario.injectClosed(
                        rampConcurrentUsers(0).to(NUTZER).during(Duration.ofSeconds(30)),
                        constantConcurrentUsers(NUTZER).during(Duration.ofMinutes(2))
                )
        )
                .protocols(httpProtokoll)
                .maxDuration(Duration.ofMinutes(5))
                .assertions(
                        details("POST /api/anmeldung").responseTime().percentile(95.0).lt(500),
                        details("POST /api/anmeldung").failedRequests().percent().lt(0.5),
                        details("GET /api/konten").responseTime().percentile(95.0).lt(500),
                        details("GET /api/konten").failedRequests().percent().lt(0.5),
                        details("GET /api/konten/{iban}/umsaetze").responseTime().percentile(95.0).lt(500),
                        details("GET /api/konten/{iban}/umsaetze").failedRequests().percent().lt(0.5)
                );
    }

    /**
     * Einmalige Vorbereitung vor der Last: Lastdaten zuruecksetzen
     * (POST /api/test/lasttest/reset, nur Testbetrieb). Nicht gemessen, ohne
     * Zeit- oder Fehlerziel.
     */
    @Override
    public void before() {
        try {
            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(10))
                    .build();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BASIS_URL + "/api/test/lasttest/reset"))
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.noBody())
                    .build();
            HttpResponse<String> antwort = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (antwort.statusCode() != 204) {
                throw new IllegalStateException(
                        "Lastdaten liessen sich nicht zuruecksetzen (Status " + antwort.statusCode()
                                + ", laeuft der Dienst mit TEST_MODE=1?)");
            }
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalStateException("Lastdaten liessen sich nicht zuruecksetzen: " + e.getMessage(), e);
        }
    }
}
